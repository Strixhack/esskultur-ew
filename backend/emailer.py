import os
import re
import ipaddress
import logging
import httpx
from html import escape
from html.parser import HTMLParser
from urllib.parse import urlparse

logger = logging.getLogger(__name__)

# Email relay: set EMAIL_PROVIDER_URL and EMAIL_API_KEY in .env to point at
# your own Resend/SendGrid/etc. proxy. While EMAIL_ENABLED=false the sender
# is never called, so this can be wired up later without code changes.
EMAIL_BASE_URL = os.environ.get("EMAIL_PROVIDER_URL", "")
EMAIL_KEY = os.environ.get("EMAIL_API_KEY")
EMAIL_FROM_NAME = os.environ.get("EMAIL_FROM_NAME", "Esskultur EW")
EMAIL_REPLY_TO = os.environ.get("EMAIL_REPLY_TO")
OWNER_EMAIL = os.environ.get("OWNER_EMAIL")

_SHORTENERS = ("bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "goo.gl", "rebrand.ly")
_CRED_ASK = ("reply with your password", "reply with the code", "send your password", "cvv",
             "send us your password", "enter your password below", "confirm your card number",
             "your full card number", "seed phrase", "recovery phrase", "verify your card",
             "social security number", "confirm your bank details")
_HOSTISH = re.compile(r"\b(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})", re.I)


def _host_ok(host: str) -> bool:
    if not host or "xn--" in host:
        return False
    try:
        ipaddress.ip_address(host)
        return False
    except ValueError:
        pass
    return not any(host == s or host.endswith("." + s) for s in _SHORTENERS)


def _same_site(shown: str, real: str) -> bool:
    return shown == real or real.endswith("." + shown) or shown.endswith("." + real)


class _EmailScan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.urls, self.anchors = set(), [], []
        self._href, self._text = None, []

    def handle_starttag(self, tag, attrs):
        self.tags.add(tag.lower())
        self.urls += [v for k, v in attrs if k.lower() in ("href", "src") and v]
        if tag.lower() == "a":
            self._href = dict((k.lower(), v) for k, v in attrs).get("href")
            self._text = []

    def handle_data(self, data):
        if self._href is not None:
            self._text.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "a" and self._href is not None:
            self.anchors.append((self._href, "".join(self._text)))
            self._href, self._text = None, []


def _assert_safe_email(subject: str, html: str) -> None:
    scan = _EmailScan()
    scan.feed(html)
    if scan.tags & {"form", "input", "textarea", "select"}:
        raise ValueError("No forms or input fields in email (G2)")
    body = f"{subject}\n{html}".lower()
    for p in _CRED_ASK:
        if p in body:
            raise ValueError(f"Email asks the recipient for credentials: {p!r} (G2)")
    for url in scan.urls:
        low = url.strip().lower()
        if low.startswith(("mailto:", "tel:", "cid:", "#")):
            continue
        if not low.startswith("https://"):
            raise ValueError(f"Email links/assets must be absolute https: {url!r} (G3)")
        host = urlparse(low).hostname or ""
        if not _host_ok(host) or urlparse(low).username is not None:
            raise ValueError(f"Shortened, numeric-host or credential-bearing URL: {url!r} (G3)")
    for href, text in scan.anchors:
        real = urlparse(href.strip().lower()).hostname or ""
        if not real:
            continue
        for m in _HOSTISH.finditer(text):
            if not _same_site(m.group(1).lower(), real):
                raise ValueError(f"Anchor text {m.group(1)!r} != real link host {real!r} (G3)")


async def send_email(*, to: str, subject: str, html: str, reply_to: str | None = None) -> str | None:
    _assert_safe_email(subject, html)
    payload = {"to": [to], "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if reply_to or EMAIL_REPLY_TO:
        payload["contact_email"] = reply_to or EMAIL_REPLY_TO
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            f"{EMAIL_BASE_URL}/api/v1/email/send",
            headers={"X-Email-Key": EMAIL_KEY},
            json=payload,
        )
    resp.raise_for_status()
    return resp.json().get("id")


_SERVICE_LABELS = {
    "de": {"catering": "Catering", "food_truck": "Food Truck", "pop_up": "Pop-Up", "event": "Event"},
    "en": {"catering": "Catering", "food_truck": "Food Truck", "pop_up": "Pop-Up", "event": "Event"},
}
_TYPE_LABELS = {
    "de": {"corporate": "Firmenevent", "private": "Privat", "wedding": "Hochzeit", "festival": "Festival", "party": "Party", "other": "Sonstiges"},
    "en": {"corporate": "Corporate", "private": "Private", "wedding": "Wedding", "festival": "Festival", "party": "Party", "other": "Other"},
}


def build_quote_email(q: dict) -> tuple[str, str]:
    lang = "en" if q.get("language") == "en" else "de"
    service = _SERVICE_LABELS[lang].get(q.get("service"), q.get("service") or "—")
    event_type = _TYPE_LABELS[lang].get(q.get("event_type"), q.get("event_type") or "—")

    if lang == "de":
        subject = f"Neue Anfrage: {service} — {q.get('name', '')}"
        heading = "Neue Anfrage über die Website"
        labels = [("Leistung", service), ("Event-Art", event_type), ("Datum", q.get("date")),
                  ("Zeit", f"{q.get('start_time') or '—'} – {q.get('end_time') or '—'}"),
                  ("Ort", q.get("location")), ("Gäste", q.get("guests")),
                  ("Kulinarik", q.get("cuisine")), ("Präferenzen", ", ".join(q.get("dietary") or [])),
                  ("Budget", q.get("budget")), ("Name", q.get("name")), ("Firma", q.get("company")),
                  ("E-Mail", q.get("email")), ("Telefon", q.get("phone")), ("Nachricht", q.get("message"))]
        footer = "Diese Anfrage wurde über das Formular auf der Esskultur-EW-Website gesendet."
    else:
        subject = f"New inquiry: {service} — {q.get('name', '')}"
        heading = "New inquiry via the website"
        labels = [("Service", service), ("Event type", event_type), ("Date", q.get("date")),
                  ("Time", f"{q.get('start_time') or '—'} – {q.get('end_time') or '—'}"),
                  ("Location", q.get("location")), ("Guests", q.get("guests")),
                  ("Food", q.get("cuisine")), ("Preferences", ", ".join(q.get("dietary") or [])),
                  ("Budget", q.get("budget")), ("Name", q.get("name")), ("Company", q.get("company")),
                  ("Email", q.get("email")), ("Phone", q.get("phone")), ("Message", q.get("message"))]
        footer = "This inquiry was sent via the form on the Esskultur EW website."

    rows = "".join(
        f'<tr><td style="padding:8px 16px 8px 0;color:#888;font-size:13px;vertical-align:top;white-space:nowrap">{escape(k)}</td>'
        f'<td style="padding:8px 0;color:#111;font-size:14px">{escape(str(v)) if v not in (None, "", []) else "—"}</td></tr>'
        for k, v in labels
    )
    html = (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" '
        'style="font-family:Arial,sans-serif;background:#f8f6f0;padding:24px">'
        '<tr><td style="background:#0e0e10;padding:20px 24px">'
        '<span style="color:#fff;font-size:18px;font-weight:bold;letter-spacing:-0.5px">ESSKULTUR</span>'
        '<span style="background:#a3e635;color:#0e0e10;font-size:11px;font-weight:bold;padding:3px 8px;border-radius:10px;margin-left:8px">EW</span>'
        f'</td></tr><tr><td style="background:#fff;padding:24px">'
        f'<p style="font-size:16px;font-weight:bold;margin:0 0 16px">{escape(heading)}</p>'
        f'<table role="presentation" cellpadding="0" cellspacing="0">{rows}</table>'
        f'</td></tr><tr><td style="padding:16px 24px;color:#888;font-size:12px">'
        f'{escape(footer)} · <a href="https://www.esskulturew.de/">esskulturew.de</a>'
        '</td></tr></table>'
    )
    return subject, html


async def send_quote_notification(q: dict) -> None:
    if not (EMAIL_KEY and OWNER_EMAIL):
        logger.warning("Email not configured — skipping quote notification")
        return
    try:
        subject, html = build_quote_email(q)
        await send_email(to=OWNER_EMAIL, subject=subject, html=html, reply_to=q.get("email"))
        logger.info(f"Quote notification sent for {q.get('id')}")
    except Exception as e:
        logger.error(f"Quote notification failed for {q.get('id')}: {e}")


def build_customer_confirmation_email(q: dict) -> tuple[str, str]:
    lang = "en" if q.get("language") == "en" else "de"
    service = _SERVICE_LABELS[lang].get(q.get("service"), q.get("service") or "—")
    event_type = _TYPE_LABELS[lang].get(q.get("event_type"), q.get("event_type") or "—")
    name = (q.get("name") or "").strip()

    if lang == "de":
        subject = "Deine Anfrage ist eingegangen — Esskultur EW"
        heading = f"Danke{', ' + name if name else ''}!"
        intro = ("Deine Anfrage ist bei uns eingegangen. Wir melden uns "
                 "schnellstmöglich mit einem ersten Angebot. Hier noch einmal deine Angaben:")
        summary_label = "Deine Angaben"
        fields = [("Leistung", service), ("Event-Art", event_type), ("Datum", q.get("date")),
                  ("Ort", q.get("location")), ("Gäste", q.get("guests"))]
        contact = "Fragen? Antworte einfach auf diese E-Mail."
        footer = ("Esskultur EW · Berlin — Du erhältst diese E-Mail, weil du uns "
                  "über unsere Website kontaktiert hast.")
    else:
        subject = "Your inquiry is in — Esskultur EW"
        heading = f"Thank you{', ' + name if name else ''}!"
        intro = ("Your inquiry has landed with us. We'll get back to you with a first "
                 "quote as soon as possible. Here are your details again:")
        summary_label = "Your details"
        fields = [("Service", service), ("Event type", event_type), ("Date", q.get("date")),
                  ("Location", q.get("location")), ("Guests", q.get("guests"))]
        contact = "Questions? Just reply to this email."
        footer = ("Esskultur EW · Berlin — You received this email because you "
                  "contacted us via our website.")

    rows = "".join(
        f'<tr><td style="padding:6px 16px 6px 0;color:#888;font-size:13px;vertical-align:top;white-space:nowrap">{escape(k)}</td>'
        f'<td style="padding:6px 0;color:#111;font-size:14px">{escape(str(v)) if v not in (None, "") else "—"}</td></tr>'
        for k, v in fields
    )
    html = (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" '
        'style="font-family:Arial,sans-serif;background:#f8f6f0;padding:24px">'
        '<tr><td style="background:#0e0e10;padding:20px 24px">'
        '<span style="color:#fff;font-size:18px;font-weight:bold;letter-spacing:-0.5px">ESSKULTUR</span>'
        '<span style="background:#a3e635;color:#0e0e10;font-size:11px;font-weight:bold;padding:3px 8px;border-radius:10px;margin-left:8px">EW</span>'
        f'</td></tr><tr><td style="background:#fff;padding:24px">'
        f'<p style="font-size:20px;font-weight:bold;margin:0 0 12px">{escape(heading)}</p>'
        f'<p style="font-size:14px;color:#444;margin:0 0 18px;line-height:1.6">{escape(intro)}</p>'
        f'<p style="font-size:11px;color:#65a30d;font-weight:bold;letter-spacing:2px;text-transform:uppercase;margin:0 0 8px">{escape(summary_label)}</p>'
        f'<table role="presentation" cellpadding="0" cellspacing="0">{rows}</table>'
        f'<p style="font-size:14px;color:#444;margin:18px 0 0;line-height:1.6">{escape(contact)}</p>'
        f'</td></tr><tr><td style="padding:16px 24px;color:#888;font-size:12px">'
        f'{escape(footer)} · <a href="https://www.esskulturew.de/">esskulturew.de</a>'
        '</td></tr></table>'
    )
    return subject, html


async def send_customer_confirmation(q: dict) -> None:
    recipient = (q.get("email") or "").strip()
    if not EMAIL_KEY or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", recipient):
        logger.warning(f"Skipping customer confirmation for {q.get('id')} — no valid recipient")
        return
    try:
        subject, html = build_customer_confirmation_email(q)
        await send_email(to=recipient, subject=subject, html=html, reply_to=EMAIL_REPLY_TO)
        logger.info(f"Customer confirmation sent for {q.get('id')}")
    except Exception as e:
        logger.error(f"Customer confirmation failed for {q.get('id')}: {e}")


async def send_quote_emails(q: dict) -> None:
    await send_quote_notification(q)
    await send_customer_confirmation(q)


def build_reply_email(q: dict, subject: str, message: str) -> tuple[str, str]:
    lang = "en" if q.get("language") == "en" else "de"
    name = (q.get("name") or "").strip()
    if lang == "de":
        greeting = f"Hallo {name}," if name else "Hallo,"
        footer = "Esskultur EW · Berlin — antworte einfach auf diese E-Mail."
    else:
        greeting = f"Hi {name}," if name else "Hi,"
        footer = "Esskultur EW · Berlin — just reply to this email."
    body = escape(message).replace("\n", "<br>")
    html = (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" '
        'style="font-family:Arial,sans-serif;background:#f8f6f0;padding:24px">'
        '<tr><td style="background:#0e0e10;padding:20px 24px">'
        '<span style="color:#fff;font-size:18px;font-weight:bold;letter-spacing:-0.5px">ESSKULTUR</span>'
        '<span style="background:#a3e635;color:#0e0e10;font-size:11px;font-weight:bold;padding:3px 8px;border-radius:10px;margin-left:8px">EW</span>'
        f'</td></tr><tr><td style="background:#fff;padding:24px">'
        f'<p style="font-size:15px;font-weight:bold;margin:0 0 14px">{escape(greeting)}</p>'
        f'<p style="font-size:14px;color:#222;margin:0;line-height:1.7">{body}</p>'
        f'</td></tr><tr><td style="padding:16px 24px;color:#888;font-size:12px">'
        f'{escape(footer)} · <a href="https://www.esskulturew.de/">esskulturew.de</a>'
        '</td></tr></table>'
    )
    return subject, html


async def send_quote_reply(q: dict, subject: str, message: str) -> None:
    recipient = (q.get("email") or "").strip()
    if not EMAIL_KEY or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", recipient):
        raise ValueError("No valid recipient for quote reply")
    final_subject, html = build_reply_email(q, subject, message)
    await send_email(to=recipient, subject=final_subject, html=html, reply_to=EMAIL_REPLY_TO)
