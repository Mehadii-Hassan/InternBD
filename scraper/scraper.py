#!/usr/bin/env python3
"""
InternBD Automatic Daily Scraper (v2)
Scrapes internship listings and writes to Supabase (live mode only).
Source types: ats_json (Lever), ashby_json, greenhouse_json, workable_json,
smartrecruiters_json, html / html_js (generic + pagination + detail crawl).
"""
import argparse
import html as html_lib
import json
import re
import time
import sys
import os
import hashlib
from datetime import datetime, timezone, timedelta, date
from urllib.parse import urljoin, urlparse, urlunparse, parse_qsl, urlencode
from urllib.robotparser import RobotFileParser

import requests
from bs4 import BeautifulSoup

try:
    from playwright.sync_api import sync_playwright
    PLAYWRIGHT_AVAILABLE = True
except ImportError:
    PLAYWRIGHT_AVAILABLE = False
try:
    from supabase import create_client
except ImportError:
    create_client = None

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def load_env_file():
    env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env.local')
    env = {}
    if os.path.exists(env_path):
        with open(env_path, 'r', encoding='utf-8', errors='ignore') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    env[key.strip()] = value.strip().strip('"').strip("'")
    return env


def get_config():
    """os.environ first, fall back to .env.local parse. No exit/import side-effects."""
    file_env = load_env_file()
    def _get(key, default=None):
        v = os.environ.get(key)
        if v:
            return v
        return file_env.get(key, default)
    return {
        'NEXT_PUBLIC_SUPABASE_URL': _get('NEXT_PUBLIC_SUPABASE_URL'),
        'SUPABASE_SERVICE_ROLE_KEY': _get('SUPABASE_SERVICE_ROLE_KEY'),
        'TELEGRAM_BOT_TOKEN': _get('TELEGRAM_BOT_TOKEN'),
        'TELEGRAM_CHANNEL_ID': _get('TELEGRAM_CHANNEL_ID'),
    }


CONFIG = get_config()
_supabase_client = None


def get_supabase():
    global _supabase_client
    if _supabase_client is None:
        cfg = get_config()
        url = cfg.get('NEXT_PUBLIC_SUPABASE_URL')
        key = cfg.get('SUPABASE_SERVICE_ROLE_KEY')
        if not url or not key:
            raise RuntimeError('Missing Supabase credentials (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)')
        if create_client is None:
            raise RuntimeError('supabase package not installed')
        _supabase_client = create_client(url, key)
    return _supabase_client


SOURCES_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sources.json')
with open(SOURCES_PATH, 'r', encoding='utf-8') as f:
    SOURCES_CONFIG = json.load(f)
SOURCES = SOURCES_CONFIG.get('sources', [])
SETTINGS = SOURCES_CONFIG.get('settings', {})
REQUEST_DELAY = SETTINGS.get('request_delay_seconds', 2)
TIMEOUT = SETTINGS.get('timeout_seconds', 15)
MAX_RETRIES = SETTINGS.get('max_retries', 3)
USER_AGENT = SETTINGS.get('user_agent', 'InternBD-Scraper/1.0')
HEADERS = {
    'User-Agent': USER_AGENT,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
}
JSON_HEADERS = dict(HEADERS)
JSON_HEADERS['Accept'] = 'application/json'

INTERNSHIP_KEYWORDS = [
    'intern', 'internship', 'trainee', 'apprentice', 'industrial attachment',
    'industrial training', 'management trainee', 'graduate trainee',
    'probationary officer',
    'ইন্টার্ন', 'ইন্টার্নশিপ', 'প্রশিক্ষণার্থী',
]
# words handled by regex in is_internship, excluded from plain substring loop
_REGEX_KEYWORDS = {'intern', 'internship', 'trainee'}

DIVISION_MAP = {
    'dhaka': 'Dhaka', 'chattogram': 'Chattogram', 'chittagong': 'Chattogram',
    'rajshahi': 'Rajshahi', 'sylhet': 'Sylhet', 'khulna': 'Khulna',
    'barishal': 'Barishal', 'barisal': 'Barishal', 'rangpur': 'Rangpur',
    'mymensingh': 'Mymensingh', 'remote': 'Remote',
}
DEPT_KEYWORDS = {
    'CSE': ['computer', 'cse', 'software', 'it ', 'information technology', 'frontend', 'backend', 'full stack', 'web developer', 'mobile developer', 'react', 'node', 'python', 'javascript', 'devops', 'cybersecurity', 'ai', 'ml', 'data science'],
    'EEE': ['eee', 'electrical', 'electronics', 'power', 'telecom', 'communication engineering'],
    'BBA': ['bba', 'business', 'management', 'marketing', 'hr', 'human resource', 'operations', 'supply chain', 'project management', 'product'],
    'Marketing': ['marketing', 'digital marketing', 'seo', 'social media', 'brand', 'content'],
    'Finance': ['finance', 'accounting', 'accountant', 'audit', 'tax', 'investment', 'banking', 'financial'],
    'Accounting': ['accounting', 'accountant', 'audit', 'bookkeeping', 'tax'],
    'English': ['english', 'content writing', 'copywriter', 'technical writer', 'editor', 'proofreader'],
    'Law': ['law', 'legal', 'counsel', 'advocate'],
    'Pharmacy': ['pharmacy', 'pharma', 'medical', 'clinical'],
    'Civil': ['civil', 'construction', 'site engineer', 'structural'],
    'Mechanical': ['mechanical', 'machine', 'manufacturing', 'production'],
    'Textile': ['textile', 'garments', 'rmg', 'apparel', 'fashion'],
    'Architecture': ['architecture', 'architect', 'interior design'],
    'Design': ['design', 'ui/ux', 'ux designer', 'ui designer', 'graphic', 'visual'],
    'Media': ['media', 'video', 'video editor', 'filmmaker', 'journalist', 'reporter'],
}
CATEGORY_KEYWORDS = {
    'Software/IT': ['software', 'developer', 'engineer', 'it ', 'web', 'app', 'tech', 'frontend', 'backend', 'full stack', 'devops', 'data', 'ai', 'ml', 'cybersecurity'],
    'Marketing': ['marketing', 'seo', 'social media', 'brand', 'digital marketing', 'growth'],
    'Design': ['design', 'ui/ux', 'ux', 'ui', 'graphic', 'visual', 'creative'],
    'Finance': ['finance', 'accounting', 'accountant', 'audit', 'investment', 'banking'],
    'HR': ['hr', 'human resource', 'recruitment', 'talent', 'people'],
    'Business': ['business', 'management', 'operations', 'supply chain', 'project', 'product'],
    'Data/AI': ['data', 'ai', 'ml', 'analytics', 'data science', 'machine learning'],
    'Content Writing': ['content', 'writing', 'copywriter', 'editor', 'technical writer'],
    'Engineering': ['engineer', 'civil', 'mechanical', 'electrical', 'eee'],
    'Others': [],
}
GENERIC_ANCHOR_TEXTS = {'apply', 'view', 'click here', 'read more', 'details', 'more', 'job', 'position', 'apply now', 'view details', 'see more', 'view job', 'learn more'}
BD_LOCATION_TERMS = ('bangladesh', 'dhaka', 'chattogram', 'chittagong', 'anywhere', 'worldwide')
EXTRA_SOURCE_KEYS = ('company', 'lever_site', 'board', 'account', 'smartrecruiters_company', 'default_location', 'render_js', 'ashby_slug')

def _normalize_title_text(text):
    s = re.sub(r'[^a-z0-9\s]', ' ', str(text or '').lower())
    return re.sub(r'\s+', ' ', s).strip()


def _normalize_marker_text(text):
    s = str(text or '').lower().replace('&', ' and ').replace('.', '')
    return re.sub(r'\s+', ' ', s).strip()


TITLE_DENYLIST_RAW = {
    "contact us", "publications", "download forms", "favourite links", "favorite links",
    "annual report", "tender notice", "investment calculator", "career", "careers",
    "internship", "internships", "early careers", "future careers", "home", "about us",
    "about", "jobs", "vacancies", "vacancy", "openings", "apply now", "view details",
    "read more", "learn more", "see more", "departments", "our team", "investors",
    "media", "news", "events", "blog", "contact", "tenders", "downloads", "forms",
    "calculator", "sitemap", "privacy policy", "terms", "netherlands",
    "early careers at unilever uk & ireland",
}
TITLE_DENYLIST = {_normalize_title_text(x) for x in TITLE_DENYLIST_RAW}
NON_BD_MARKERS = [
    "uk and ireland", "uk & ireland", "u.k.", "united kingdom", "netherlands", "united states",
    "u.s.a.", "usa only", "india only", "malaysia", "singapore", "canada", "australia",
]
_BD_MARKERS = ("bangladesh", "dhaka", "bangla", "chattogram")
_NON_BD_MARKERS_NORM = tuple(dict.fromkeys(_normalize_marker_text(x) for x in NON_BD_MARKERS))
_BD_MARKERS_NORM = tuple(_normalize_marker_text(x) for x in _BD_MARKERS)


def title_ok(title, context_text=None):
    """Reject junk/denylist/short titles and non-BD titles.
    NON_BD: title always; title+context only when context_text is given (generic).
    ATS callers pass no context (title only)."""
    if not title:
        return False
    cleaned = re.sub(r'\s+', ' ', str(title)).strip()
    if len(cleaned) < 10:
        return False
    if _normalize_title_text(cleaned) in TITLE_DENYLIST:
        return False
    title_low = _normalize_marker_text(cleaned)
    if any(m in title_low for m in _NON_BD_MARKERS_NORM) and not any(b in title_low for b in _BD_MARKERS_NORM):
        return False
    if context_text is not None:
        combined = _normalize_marker_text(f"{cleaned} {context_text or ''}")
        if any(m in combined for m in _NON_BD_MARKERS_NORM) and not any(b in combined for b in _BD_MARKERS_NORM):
            return False
    return True


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def today_bd():
    bd_tz = timezone(timedelta(hours=6))
    return datetime.now(bd_tz).date()


def clean_company_name(name):
    if not name:
        return 'Unknown Company'
    suffixes = [' Bangladesh Careers', ' Careers', ' (Lever)', ' Bangladesh', ' BD']
    result = str(name).strip()
    changed = True
    while changed:
        changed = False
        low = result.lower()
        for suf in suffixes:
            if low.endswith(suf.lower()):
                result = result[:-len(suf)].strip().strip(',-')
                changed = True
                break
    return result.strip() or 'Unknown Company'


def check_robots_txt(source_url):
    try:
        parsed = urlparse(source_url)
        robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
        rp = RobotFileParser()
        rp.set_url(robots_url)
        rp.read()
        return rp.can_fetch(USER_AGENT, source_url), None
    except Exception as e:
        return True, f"Could not read robots.txt: {str(e)}"


def fetch_page(url):
    for attempt in range(MAX_RETRIES):
        try:
            resp = requests.get(url, headers=HEADERS, timeout=TIMEOUT, allow_redirects=True)
            if resp.status_code == 200:
                return resp.text, None
            elif resp.status_code in (403, 404):
                return None, f"HTTP {resp.status_code}"
            else:
                time.sleep(REQUEST_DELAY * (attempt + 1))
        except requests.exceptions.Timeout:
            time.sleep(REQUEST_DELAY * (attempt + 1))
        except requests.exceptions.ConnectionError:
            time.sleep(REQUEST_DELAY * (attempt + 1))
        except Exception as e:
            return None, str(e)
    return None, f"Max retries ({MAX_RETRIES}) exceeded"


def fetch_json(url):
    """Returns (data, error, status)."""
    try:
        resp = requests.get(url, headers=JSON_HEADERS, timeout=TIMEOUT, allow_redirects=True)
    except Exception as e:
        return None, str(e), None
    if resp.status_code != 200:
        return None, f"HTTP {resp.status_code}", resp.status_code
    try:
        return resp.json(), None, resp.status_code
    except Exception:
        try:
            return json.loads(resp.text), None, resp.status_code
        except Exception as e:
            return None, f"Invalid JSON: {e}", resp.status_code


def is_internship(text):
    if not text:
        return False
    low = str(text).lower()
    if re.search(r'\bintern(?:s|ship|ships|ed|ing)?\b', low):
        return True
    if re.search(r'\btrainee\w*\b', low):
        return True
    for kw in INTERNSHIP_KEYWORDS:
        if kw in _REGEX_KEYWORDS:
            continue
        if kw.lower() in low:
            return True
    return False


def detect_department(text):
    text_lower = (text or '').lower()
    scores = {}
    for dept, keywords in DEPT_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > 0:
            scores[dept] = score
    return max(scores, key=scores.get) if scores else 'Others'


def detect_category(text):
    text_lower = (text or '').lower()
    scores = {}
    for cat, keywords in CATEGORY_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > 0:
            scores[cat] = score
    return max(scores, key=scores.get) if scores else 'Others'


def detect_location(text):
    text_lower = (text or '').lower()
    for key, division in DIVISION_MAP.items():
        if key in text_lower:
            return division
    return 'Dhaka'


def detect_paid_v2(text):
    """Returns (is_paid, stipend_str). Unpaid signals win; amount near money context wins next."""
    t = text or ''
    low = t.lower()
    unpaid_signals = ('unpaid', 'no stipend', 'volunteer', 'not paid', 'no salary', 'without stipend', 'uncompensated')
    if any(s in low for s in unpaid_signals):
        return 'Unpaid', ''
    amount_patterns = [
        r'(?:৳|Tk\.?|BDT)\s*([0-9][0-9,]{2,})',
        r'([0-9][0-9,]{2,})\s*(?:taka|bdt)\b',
    ]
    money_context = ('stipend', 'salary', 'allowance', 'month', 'monthly', 'paid', 'per month', 'honorarium', 'remuneration')
    for pat in amount_patterns:
        for m in re.finditer(pat, t, re.IGNORECASE):
            window = low[max(0, m.start() - 80): m.end() + 80]
            if any(c in window for c in money_context):
                try:
                    amt = int(m.group(1).replace(',', ''))
                except ValueError:
                    continue
                return 'Paid', f"৳{amt:,}/month"
    # amount found even without nearby context word (currency itself is a strong signal)
    for pat in amount_patterns:
        m = re.search(pat, t, re.IGNORECASE)
        if m:
            try:
                amt = int(m.group(1).replace(',', ''))
                return 'Paid', f"৳{amt:,}/month"
            except ValueError:
                pass
    money_hints = ('stipend', 'salary', 'allowance', 'paid', 'per month', 'monthly')
    if any(h in low for h in money_hints):
        return 'Paid', ''
    return 'Unpaid', ''


def detect_paid(text):
    return detect_paid_v2(text)[0]


def detect_duration(text):
    t = (text or '').lower()
    m = re.search(r'(\d+)\s*[- ]?\s*months?\b', t)
    if m:
        n = int(m.group(1))
        nearest = min([1, 2, 3, 6, 12], key=lambda x: (abs(x - n), x))
        return '1 month' if nearest == 1 else f'{nearest} months'
    m = re.search(r'(\d+)\s*[- ]?\s*weeks?\b', t)
    if m:
        n = int(m.group(1))
        if n <= 6:
            return '1 month'
        elif n <= 10:
            return '2 months'
        elif n <= 16:
            return '3 months'
        elif n <= 26:
            return '6 months'
        else:
            return '12 months'
    return '3 months'


def detect_work_mode(text):
    text_lower = (text or '').lower()
    if 'hybrid' in text_lower:
        return 'Hybrid'
    if 'remote' in text_lower or 'work from home' in text_lower or 'wfh' in text_lower:
        return 'Remote'
    return 'On-site'


def normalize_deadline(text):
    """Returns (date_str, found_bool). Not found -> BD today+30."""
    t = (text or '').strip()
    months = {'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'may': 5, 'jun': 6,
              'jul': 7, 'aug': 8, 'sep': 9, 'oct': 10, 'nov': 11, 'dec': 12}
    patterns = [
        r'(\d{4})[-/](\d{1,2})[-/](\d{1,2})',
        r'(\d{1,2})[-/](\d{1,2})[-/](\d{4})',
        r'(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*,?\s+(\d{4})',
        r'(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})',
    ]
    for pattern in patterns:
        m = re.search(pattern, t, re.IGNORECASE)
        if not m:
            continue
        g = m.groups()
        try:
            if g[1].lower()[:3] in months and g[0].lower()[:3] not in months and not g[0].isdigit() is False:
                pass
            if len(g[0]) == 4 and g[0].isdigit():
                year, month, day = int(g[0]), int(g[1]), int(g[2])
            elif g[1].lower()[:3] in months:
                day, month, year = int(g[0]), months[g[1].lower()[:3]], int(g[2])
            elif g[0].lower()[:3] in months:
                month, day, year = months[g[0].lower()[:3]], int(g[1]), int(g[2])
            else:
                day, month, year = int(g[0]), int(g[1]), int(g[2])
            d = date(year, month, day)
            return d.isoformat(), True
        except (ValueError, IndexError, KeyError):
            continue
    bd_tz = timezone(timedelta(hours=6))
    default = datetime.now(bd_tz) + timedelta(days=30)
    return default.date().isoformat(), False


def extract_text(element):
    if element is None:
        return ''
    return element.get_text(separator=' ', strip=True)


def strip_html(text, unescape=False):
    if not text:
        return ''
    s = str(text)
    if unescape:
        s = html_lib.unescape(s)
    if '<' in s or '>' in s:
        try:
            soup = BeautifulSoup(s, 'html.parser')
            s = soup.get_text(separator=' ')
        except Exception:
            s = re.sub(r'<[^>]+>', ' ', s)
    s = html_lib.unescape(s)
    return re.sub(r'\s+', ' ', s).strip()


def clean_detail_text(html_text):
    """Cleaned text keeping paragraph-ish line breaks, capped by caller."""
    if not html_text:
        return ''
    try:
        soup = BeautifulSoup(html_text, 'html.parser')
        for tag in soup(['script', 'style', 'nav', 'footer', 'header']):
            tag.decompose()
        raw = soup.get_text(separator='\n')
    except Exception:
        raw = re.sub(r'<[^>]+>', '\n', html_text)
    lines = []
    for line in raw.splitlines():
        c = re.sub(r'\s+', ' ', line).strip()
        if c:
            lines.append(c)
    return '\n'.join(lines).strip()


def normalize_url(url, base_url=None):
    """Join (if base given) then dedupe-normalize: lower scheme+host, drop fragment,
    drop utm_*/fbclid/gclid/mc_cid params, strip trailing '/'."""
    if not url:
        return None
    try:
        full = urljoin(base_url, url) if base_url else str(url)
        parsed = urlparse(full)
        query_pairs = [(k, v) for k, v in parse_qsl(parsed.query, keep_blank_values=True)
                       if not k.lower().startswith('utm_') and k.lower() not in ('fbclid', 'gclid', 'mc_cid')]
        path = parsed.path.rstrip('/') if parsed.path else parsed.path
        return urlunparse((parsed.scheme.lower(), parsed.netloc.lower(), path, parsed.params,
                           urlencode(query_pairs), ''))
    except Exception:
        return None


def registrable_domain(url):
    try:
        host = (urlparse(url).hostname or '').lower()
    except Exception:
        return ''
    if host.startswith('www.'):
        host = host[4:]
    parts = host.split('.')
    if len(parts) >= 4 and parts[-2] in ('com', 'co', 'org', 'net', 'ac', 'edu') and len(parts[-1]) == 2:
        return '.'.join(parts[-3:])
    if len(parts) >= 2:
        return '.'.join(parts[-2:])
    return host


def same_registrable_domain(u1, u2):
    if not u1 or not u2:
        return False
    return registrable_domain(u1) == registrable_domain(u2) and registrable_domain(u1) != ''


def is_bd_location(location, title, workplace_type=None, default_location=None):
    if default_location:
        return True
    loc = (location or '').lower()
    if any(term in loc for term in BD_LOCATION_TERMS):
        return True
    if is_internship(title or '') and 'remote' in loc:
        return True
    if workplace_type and str(workplace_type).lower() == 'remote' and is_internship(title or ''):
        return True
    if workplace_type and 'remote' in str(workplace_type).lower() and is_internship(title or ''):
        return True
    return False


def first_email(text):
    m = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', text or '')
    return m.group(0) if m else None

def build_internship(title, company_name, source_name, listing_url, apply_link, full_text, location_text=None, description_text=None):
    full_text = full_text or ''
    desc = (description_text if description_text is not None else full_text) or ''
    is_paid, stipend = detect_paid_v2(full_text)
    deadline, deadline_found = normalize_deadline(full_text)
    return {
        'title': (title or 'Internship Position').strip()[:200],
        'company_name': company_name or clean_company_name(source_name),
        'location': detect_location(location_text or full_text),
        'department': detect_department(full_text),
        'category': detect_category(full_text),
        'work_mode': detect_work_mode(full_text),
        'is_paid': is_paid,
        'stipend': stipend,
        'duration': detect_duration(full_text),
        'deadline': deadline,
        '_deadline_found': deadline_found,
        'description': desc[:4000],
        'requirements': [],
        'responsibilities': [],
        'apply_link': apply_link or None,
        'apply_email': first_email(full_text),
        'source_name': source_name,
        'source_url': apply_link or listing_url,
    }


def ensure_company(name, slug_override=None, website=None, career_url=None, logo_url=None, is_trusted=False):
    """Ensure company exists in DB, return company_slug."""
    supabase = get_supabase()
    if not name:
        name = 'Unknown Company'
    slug = slug_override or name.lower().replace(' ', '-')[:50]
    slug = re.sub(r'[^a-z0-9-]', '-', slug)
    try:
        existing = supabase.table('companies').select('slug').eq('slug', slug).execute()
        if existing.data:
            return slug
    except Exception:
        pass
    try:
        supabase.table('companies').insert({
            'name': name, 'slug': slug, 'website': website, 'career_url': career_url,
            'logo_url': logo_url, 'is_trusted': is_trusted, 'is_sample': False,
        }).execute()
        return slug
    except Exception:
        slug = f"{slug}-{hashlib.md5(name.encode()).hexdigest()[:8]}"
        try:
            supabase.table('companies').insert({
                'name': name, 'slug': slug, 'website': website, 'career_url': career_url,
                'logo_url': logo_url, 'is_trusted': is_trusted, 'is_sample': False,
            }).execute()
            return slug
        except Exception as e2:
            print(f"    COMPANY INSERT ERROR: {e2}")
            return None


def render_js_page(url):
    """Playwright-render a page, return (html, error)."""
    if not PLAYWRIGHT_AVAILABLE:
        return None, 'Playwright not available'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            page.set_extra_http_headers(HEADERS)
            page.goto(url, timeout=TIMEOUT * 1000, wait_until="networkidle")
            page.wait_for_timeout(3000)
            content = page.content()
            browser.close()
            return content, None
    except Exception as e:
        return None, f"Playwright error: {e}"


def looks_like_js_shell(html_text, candidate_count=0):
    if not html_text:
        return True
    if candidate_count and candidate_count > 0:
        return False
    return len(html_text) < 20000 or 'id="root"' in html_text or '__next' in html_text


def parse_lever_json(site_name, source_url, source=None, max_per_source=0):
    """Parse Lever public JSON API. BD pass via location terms or remote+intern title."""
    source = source or {}
    api_url = f"https://api.lever.co/v0/postings/{site_name}?mode=json"
    data, error, _status = fetch_json(api_url)
    if error:
        return [], [f"{source_url}: {error}"]
    if not isinstance(data, list):
        return [], [f"{source_url}: Lever response is not a list"]
    company = source.get('company') or clean_company_name(source.get('name') or site_name)
    internships = []
    for job in data:
        if max_per_source and len(internships) >= max_per_source:
            break
        title = (job.get('text') or '').strip()
        categories = job.get('categories') or {}
        location = categories.get('location', '') or ''
        if isinstance(location, dict):
            location = location.get('name') or str(location)
        description = job.get('descriptionPlain') or strip_html(job.get('description') or '')
        additional = job.get('additionalPlain') or strip_html(job.get('additional') or '')
        full_text = f"{title} {description} {additional}"
        if not is_internship(full_text):
            continue
        if not title_ok(title):
            continue
        if not is_bd_location(location, title):
            continue
        apply_link = job.get('applyUrl') or job.get('hostedUrl') or ''
        inv = build_internship(title, company, source.get('name') or company, source_url, apply_link, full_text, location_text=location)
        internships.append(inv)
    return internships, []


def _ashby_slug(source):
    if source.get('ashby_slug'):
        return str(source['ashby_slug']).strip().strip('/')
    parts = [p for p in urlparse(source.get('url', '')).path.split('/') if p]
    return parts[0] if parts else ''


def parse_ashby_json(source, max_per_source=0):
    source_url = source.get('url', '')
    slug = _ashby_slug(source)
    if not slug:
        return [], [f"{source_url}: cannot derive Ashby slug"]
    api_url = f"https://api.ashbyhq.com/posting-api/job-board/{slug}"
    data, error, status = fetch_json(api_url)
    if error:
        return [], [f"{source_url}: {error}"]
    jobs = []
    if isinstance(data, dict):
        jobs = data.get('jobs') or data.get('data') or []
    elif isinstance(data, list):
        jobs = data
    company = source.get('company') or clean_company_name(source.get('name') or slug)
    internships = []
    for job in jobs:
        if max_per_source and len(internships) >= max_per_source:
            break
        if not isinstance(job, dict):
            continue
        title = (job.get('title') or '').strip()
        loc_raw = job.get('location') or job.get('locationName') or ''
        if isinstance(loc_raw, dict):
            location = loc_raw.get('name') or loc_raw.get('shortName') or ''
        else:
            location = str(loc_raw)
        workplace = job.get('workplaceType') or ''
        desc_html = job.get('descriptionHtml') or job.get('description') or ''
        desc = strip_html(desc_html)
        full_text = f"{title} {desc} {location}"
        if not is_internship(full_text):
            continue
        if not title_ok(title):
            continue
        if not is_bd_location(location, title, workplace_type=workplace, default_location=source.get('default_location')):
            continue
        apply_link = job.get('applyUrl') or job.get('jobUrl') or job.get('url') or ''
        inv = build_internship(title, company, source.get('name') or company, source_url, apply_link, full_text, location_text=location, description_text=desc)
        internships.append(inv)
    return internships, []


def parse_ashby_html(company_name, source_url):
    """Legacy Ashby careers page via Playwright (kept as fallback)."""
    if not PLAYWRIGHT_AVAILABLE:
        return [], [f"{source_url}: Playwright not available for Ashby JS rendering"]
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            page.set_extra_http_headers(HEADERS)
            page.goto(source_url, timeout=TIMEOUT * 1000, wait_until="networkidle")
            page.wait_for_timeout(3000)
            job_links = page.query_selector_all('a')
            seen_urls = set()
            internships = []
            for link in job_links:
                try:
                    href = link.get_attribute('href') or ''
                    link_text = (link.inner_text() or '').strip()
                    full_url = normalize_url(href, source_url)
                    if not full_url or full_url in seen_urls:
                        continue
                    seen_urls.add(full_url)
                    if not re.search(r'/[a-z-]+/[a-f0-9-]+', full_url):
                        continue
                    if not is_internship(f"{link_text} {href}"):
                        continue
                    title = link_text[:200]
                    if title.lower() in GENERIC_ANCHOR_TEXTS or len(title) < 5:
                        continue
                    if not title_ok(title):
                        continue
                    parent = link.evaluate_handle('element => element.parentElement')
                    full_text = (parent.inner_text() if parent else link_text)[:4000]
                    internships.append(build_internship(title, company_name, company_name, source_url, full_url, full_text, description_text=full_text))
                except Exception:
                    continue
            browser.close()
            return internships, []
    except Exception as e:
        return [], [f"{source_url}: Playwright error: {str(e)}"]


def _greenhouse_board(source):
    if source.get('board'):
        return str(source['board']).strip().strip('/')
    m = re.search(r'greenhouse\.io/([^/?#]+)', source.get('url', ''))
    return m.group(1) if m else ''


def parse_greenhouse_json(source, max_per_source=0):
    source_url = source.get('url', '')
    board = _greenhouse_board(source)
    if not board:
        return [], [f"{source_url}: cannot derive Greenhouse board"]
    api_url = f"https://boards-api.greenhouse.io/v1/boards/{board}/jobs?content=true"
    data, error, _status = fetch_json(api_url)
    if error:
        return [], [f"{source_url}: {error}"]
    jobs = []
    if isinstance(data, dict):
        jobs = data.get('jobs') or []
    elif isinstance(data, list):
        jobs = data
    company = source.get('company') or clean_company_name(source.get('name') or board)
    internships = []
    for job in jobs:
        if max_per_source and len(internships) >= max_per_source:
            break
        if not isinstance(job, dict):
            continue
        title = (job.get('title') or '').strip()
        loc_raw = job.get('location') or {}
        location = loc_raw.get('name') if isinstance(loc_raw, dict) else str(loc_raw)
        content = job.get('content') or job.get('description') or ''
        desc = strip_html(html_lib.unescape(str(content)), unescape=False) if content else ''
        # strip_html already unescapes; greenhouse content is html-escaped markup
        desc = strip_html(html_lib.unescape(str(content))) if content else ''
        full_text = f"{title} {desc} {location}"
        if not is_internship(full_text):
            continue
        if not title_ok(title):
            continue
        if not is_bd_location(location, title, default_location=source.get('default_location')):
            continue
        apply_link = job.get('absolute_url') or job.get('url') or ''
        internships.append(build_internship(title, company, source.get('name') or company, source_url, apply_link, full_text, location_text=location, description_text=desc))
    return internships, []


def _workable_account(source):
    if source.get('account'):
        return str(source['account']).strip().strip('/')
    m = re.search(r'apply\.workable\.com/([^/?#]+)', source.get('url', ''))
    return m.group(1) if m else ''


def parse_workable_json(source, max_per_source=0):
    source_url = source.get('url', '')
    account = _workable_account(source)
    if not account:
        return [], [f"{source_url}: cannot derive Workable account"]
    api_url = f"https://apply.workable.com/api/v1/accounts/{account}/jobs"
    data, error, status = fetch_json(api_url)
    if error:
        return [], [f"{source_url}: {error}"]
    jobs = []
    if isinstance(data, list):
        jobs = data
    elif isinstance(data, dict):
        jobs = data.get('jobs') or data.get('data') or data.get('results') or []
    if not isinstance(jobs, list):
        return [], [f"{source_url}: Workable response has no jobs list"]
    company = source.get('company') or clean_company_name(source.get('name') or account)
    internships = []
    for job in jobs:
        if max_per_source and len(internships) >= max_per_source:
            break
        if not isinstance(job, dict):
            continue
        title = (job.get('title') or job.get('name') or '').strip()
        loc_parts = []
        loc_raw = job.get('location') or {}
        if isinstance(loc_raw, dict):
            for k in ('city', 'region', 'state', 'country', 'name'):
                if loc_raw.get(k):
                    loc_parts.append(str(loc_raw[k]))
        elif loc_raw:
            loc_parts.append(str(loc_raw))
        for k in ('city', 'country', 'region'):
            if job.get(k):
                loc_parts.append(str(job[k]))
        location = ', '.join(loc_parts)
        desc = strip_html(job.get('description') or job.get('short_description') or '')
        full_text = f"{title} {desc} {location}"
        if not is_internship(full_text):
            continue
        if not title_ok(title):
            continue
        if not is_bd_location(location, title, default_location=source.get('default_location')):
            continue
        apply_link = job.get('url') or job.get('apply_url') or ''
        if not apply_link and job.get('shortcode'):
            apply_link = f"https://apply.workable.com/{account}/{job['shortcode']}"
        if not apply_link and job.get('id'):
            apply_link = f"https://apply.workable.com/{account}/{job['id']}"
        internships.append(build_internship(title, company, source.get('name') or company, source_url, apply_link, full_text, location_text=location, description_text=desc))
    return internships, []


def _smartrecruiters_company(source):
    if source.get('smartrecruiters_company'):
        return str(source['smartrecruiters_company']).strip().strip('/')
    if source.get('company'):
        return str(source['company']).strip()
    m = re.search(r'smartrecruiters\.com/([^/?#]+)', source.get('url', ''))
    return m.group(1) if m else ''


def parse_smartrecruiters_json(source, max_per_source=0):
    source_url = source.get('url', '')
    company_id = _smartrecruiters_company(source)
    if not company_id:
        return [], [f"{source_url}: cannot derive SmartRecruiters company"]
    api_url = f"https://api.smartrecruiters.com/v1/companies/{company_id}/postings?limit=100"
    data, error, _status = fetch_json(api_url)
    if error:
        return [], [f"{source_url}: {error}"]
    content = []
    if isinstance(data, dict):
        content = data.get('content') or []
    elif isinstance(data, list):
        content = data
    internships = []
    for job in content:
        if max_per_source and len(internships) >= max_per_source:
            break
        if not isinstance(job, dict):
            continue
        title = (job.get('name') or job.get('title') or '').strip()
        comp_obj = job.get('company') or {}
        company = (comp_obj.get('name') if isinstance(comp_obj, dict) else str(comp_obj)) or source.get('company') or clean_company_name(source.get('name') or company_id)
        loc_obj = job.get('location') or {}
        if isinstance(loc_obj, dict):
            location = loc_obj.get('fullAddress') or loc_obj.get('city') or loc_obj.get('country') or ''
            loc_parts = [str(loc_obj[k]) for k in ('city', 'country') if loc_obj.get(k)]
            if loc_parts and loc_obj.get('fullAddress'):
                location = loc_obj['fullAddress']
            elif loc_parts:
                location = ', '.join(loc_parts)
        else:
            location = str(loc_obj)
        sections = (((job.get('jobAd') or {}).get('sections') or {}))
        jd = sections.get('jobDescription') or {}
        desc = ''
        if isinstance(jd, dict):
            desc = jd.get('text') or ''
        elif isinstance(jd, str):
            desc = jd
        desc = strip_html(desc)
        full_text = f"{title} {desc} {location}"
        if not is_internship(full_text):
            continue
        if not title_ok(title):
            continue
        if not is_bd_location(location, title, default_location=source.get('default_location')):
            continue
        apply_link = job.get('ref') or ''
        if not apply_link and job.get('id'):
            apply_link = f"https://jobs.smartrecruiters.com/{company_id}/{job['id']}"
        internships.append(build_internship(title, company, source.get('name') or company, source_url, apply_link, full_text, location_text=location, description_text=desc))
    return internships, []

def _current_page_number(url):
    m = re.search(r'[?&]page=(\d+)', url or '')
    if m:
        return int(m.group(1))
    m = re.search(r'/page/(\d+)', url or '')
    if m:
        return int(m.group(1))
    m = re.search(r'/(\d+)/?$', urlparse(url or '').path)
    if m:
        return int(m.group(1))
    return 1


def find_next_page_url(soup, current_url):
    current_page = _current_page_number(current_url)
    wanted = current_page + 1
    candidates = []
    for a in soup.find_all('a', href=True):
        href = a.get('href', '').strip()
        if not href or href.startswith(('#', 'javascript:', 'mailto:', 'tel:')):
            continue
        full = normalize_url(href, current_url)
        if not full or not same_registrable_domain(full, current_url):
            # pagination must stay same-domain (registrable)
            host_full = (urlparse(full).hostname or '').lower().removeprefix('www.')
            host_cur = (urlparse(current_url).hostname or '').lower().removeprefix('www.')
            if host_full != host_cur:
                continue
        if full == normalize_url(current_url):
            continue
        text = extract_text(a).strip().lower()
        rel = ' '.join(a.get('rel') or []).lower()
        priority = None
        if 'next' in rel:
            priority = 0
        elif text in ('next', '>', '›', '»'):
            priority = 1
        else:
            m = re.search(r'[?&]page=(\d+)', href)
            if not m:
                m = re.search(r'/page/(\d+)', href)
            if not m:
                m = re.search(r'page/(\d+)', href)
            if m and int(m.group(1)) == wanted:
                priority = 2
            elif current_page == 1 and ('page=2' in href or 'page/2' in href):
                priority = 2
        if priority is not None:
            candidates.append((priority, full))
    if not candidates:
        return None
    candidates.sort(key=lambda x: x[0])
    return candidates[0][1]


def _extract_candidates(soup, page_url, seen_urls, generic_pool, listing_url=None):
    """First-pass candidates + generic-anchor pool. Returns candidate dicts."""
    candidates = []
    for tag in soup(['script', 'style', 'nav', 'footer', 'header']):
        tag.decompose()
    skip_patterns = ['facebook', 'twitter', 'linkedin', 'instagram', 'youtube', 'mailto:', 'tel:', 'javascript:']
    for link in soup.find_all('a', href=True):
        href = (link.get('href') or '').strip()
        if not href or href.startswith('#'):
            continue
        link_text = extract_text(link).strip()
        full_url = normalize_url(href, page_url)
        if not full_url or full_url in seen_urls:
            continue
        if full_url == normalize_url(page_url) or (listing_url and full_url == normalize_url(listing_url)):
            continue
        seen_urls.add(full_url)
        low_url = full_url.lower()
        if any(p in low_url for p in skip_patterns):
            continue
        parent = link.parent
        # walk up a bit for context if immediate parent is tiny
        context = extract_text(parent) if parent else link_text
        ancestor = parent
        hops = 0
        while ancestor is not None and len(context) < 40 and hops < 3:
            ancestor = ancestor.parent
            if ancestor is None:
                break
            ctx2 = extract_text(ancestor)
            if len(ctx2) > len(context):
                context = ctx2
            hops += 1
        context = context[:2000]
        is_generic = link_text.strip().lower() in GENERIC_ANCHOR_TEXTS or len(link_text.strip()) < 5
        combined = f"{link_text} {href}"
        keyword_hit = is_internship(combined) or is_internship(context)
        if is_generic:
            if is_internship(context):
                generic_pool.append({'title': link_text.strip(), 'url': full_url, 'context': context, 'generic': True})
            continue
        if not keyword_hit:
            continue
        title = link_text.strip()[:200]
        if len(title) < 5:
            continue
        if not title_ok(title, context):
            continue
        candidates.append({'title': title, 'url': full_url, 'context': context, 'generic': False})
    return candidates


def _detail_domain_ok(url):
    if not url:
        return False
    host = (urlparse(url).hostname or '').lower()
    return 'bdjobs' in host


def _fetch_detail(detail_url, render_js, errors, listing_url):
    html_text, error = fetch_page(detail_url)
    if error:
        return None, error
    # shell check for details: only re-render when source asks for JS and page looks like a shell
    if render_js and looks_like_js_shell(html_text, candidate_count=0):
        rendered, rerr = render_js_page(detail_url)
        if rendered:
            html_text = rendered
        elif rerr:
            errors.append(f"{listing_url}: detail JS render note for {detail_url}: {rerr}")
    return html_text, None


def _detail_heading_and_text(html_text):
    try:
        soup = BeautifulSoup(html_text, 'html.parser')
    except Exception:
        return '', clean_detail_text(html_text), ''
    heading = ''
    for tagname in ('h1', 'h2'):
        el = soup.find(tagname)
        if el:
            t = extract_text(el).strip()
            if t:
                heading = t
                break
    if not heading and soup.title:
        heading = extract_text(soup.title).strip()
    detail_title = ''
    if soup.title:
        detail_title = extract_text(soup.title).strip()
    if not detail_title:
        h1 = soup.find('h1')
        if h1:
            detail_title = extract_text(h1).strip()
    return heading, clean_detail_text(html_text), detail_title


def parse_html_generic(source_name, source_url, source=None, max_per_source=0):
    """Generic HTML / html_js: requests listing, JS-shell fallback, pagination (<=5 pages),
    first-pass candidates, detail crawl (<=25), second-pass rescue for generic anchors."""
    source = source or {}
    render_js = bool(source.get('render_js'))
    company_name = source.get('company') or source_name
    errors = []
    notes = []

    seen_page_urls = set()
    seen_candidate_urls = set()
    all_candidates = []
    generic_pool = []

    first_html = None
    first_error = None
    if render_js:
        rendered, rerr = render_js_page(source_url)
        if rendered:
            first_html = rendered
        else:
            notes.append(f"Playwright render unavailable for {source_url}: {rerr}")
            first_html, first_error = fetch_page(source_url)
    else:
        first_html, first_error = fetch_page(source_url)
    if first_error or first_html is None:
        return [], [f"{source_url}: {first_error or 'empty response'}"] + notes

    soup = BeautifulSoup(first_html, 'html.parser')
    page_candidates = _extract_candidates(soup, source_url, seen_candidate_urls, generic_pool, listing_url=source_url)
    all_candidates.extend(page_candidates)

    # JS-shell fallback when no candidates from plain HTML
    if not render_js and not all_candidates and looks_like_js_shell(first_html, candidate_count=0):
        rendered, rerr = render_js_page(source_url)
        if rendered:
            soup2 = BeautifulSoup(rendered, 'html.parser')
            extra = _extract_candidates(soup2, source_url, seen_candidate_urls, generic_pool, listing_url=source_url)
            all_candidates.extend(extra)
            soup = soup2
        elif rerr:
            notes.append(f"JS shell at {source_url}; Playwright render note: {rerr}")

    # Pagination: up to 4 more pages
    current_url = source_url
    current_soup = soup
    pages_followed = 0
    visited_pages = {normalize_url(source_url)}
    while pages_followed < 4:
        next_url = find_next_page_url(current_soup, current_url)
        if not next_url or next_url in visited_pages:
            break
        visited_pages.add(next_url)
        if normalize_url(next_url) in seen_page_urls:
            break
        seen_page_urls.add(normalize_url(next_url))
        if render_js:
            nh, nerr_note = render_js_page(next_url)
            if not nh:
                nh, nerr = fetch_page(next_url)
                if nerr:
                    notes.append(f"Pagination fetch failed {next_url}: {nerr}")
                    break
        else:
            nh, nerr = fetch_page(next_url)
            if nerr:
                notes.append(f"Pagination fetch failed {next_url}: {nerr}")
                break
        nsoup = BeautifulSoup(nh, 'html.parser')
        ncands = _extract_candidates(nsoup, next_url, seen_candidate_urls, generic_pool, listing_url=source_url)
        if not render_js and not ncands and looks_like_js_shell(nh, candidate_count=0):
            rendered, _rerr = render_js_page(next_url)
            if rendered:
                nsoup = BeautifulSoup(rendered, 'html.parser')
                ncands = _extract_candidates(nsoup, next_url, seen_candidate_urls, generic_pool, listing_url=source_url)
        all_candidates.extend(ncands)
        current_url = next_url
        current_soup = nsoup
        pages_followed += 1

    max_detail = 25 if not max_per_source else min(25, max_per_source)
    internships = []
    dropped_generic = 0
    dropped_short = 0

    def build_from_detail(candidate, detail_html):
        heading, detail_text, detail_title = _detail_heading_and_text(detail_html)
        candidate['_detail_title'] = detail_title
        first500 = detail_text[:500]
        check_text = f"{heading} {first500}"
        return heading, detail_text, check_text, detail_title

    for candidate in all_candidates[:max_detail]:
        detail_url = candidate['url']
        if normalize_url(detail_url) == normalize_url(source_url):
            continue
        use_detail = same_registrable_domain(detail_url, source_url) or _detail_domain_ok(detail_url)
        if use_detail:
            detail_html, derr = _fetch_detail(detail_url, render_js, errors, source_url)
            if detail_html:
                heading, detail_text, check_text, detail_title = build_from_detail(candidate, detail_html)
                if len(detail_text.strip()) < 80:
                    dropped_short += 1
                    notes.append(f"Dropped short-detail candidate {detail_url}: cleaned text {len(detail_text.strip())} chars < 80")
                    continue
                failed_detail_check = not is_internship(check_text)
                if candidate.get('generic') and failed_detail_check:
                    dropped_generic += 1
                    continue
                desc = detail_text[:4000]
                title = heading.strip()[:200] if heading and len(heading.strip()) >= 5 and heading.strip().lower() not in GENERIC_ANCHOR_TEXTS else candidate['title']
                if not is_internship(title) and not is_internship(detail_title):
                    notes.append(f"Dropped candidate failing detail-title gate: title={title!r} detail_title={detail_title!r}")
                    continue
                if not title_ok(title, candidate.get('context') or ''):
                    notes.append(f"Dropped candidate failing title_ok: {title!r}")
                    continue
                full_text = f"{title} {detail_text}"
                if max_per_source and len(internships) >= max_per_source:
                    break
                _inv = build_internship(title, company_name, source_name, source_url, detail_url, full_text, location_text=detail_text, description_text=desc)
                _inv['_detail_title'] = detail_title
                internships.append(_inv)
                continue
            # fetch failed: fall through to context-based build below
        # No detail fetch (cross-domain) or detail fetch failed: context-based candidate
        if not title_ok(candidate['title'], candidate.get('context')):
            continue
        if max_per_source and len(internships) >= max_per_source:
            break
        internships.append(build_internship(candidate['title'], company_name, source_name, source_url, detail_url, candidate['context'], location_text=candidate['context'], description_text=candidate['context'][:4000]))

    # Second-pass rescue: no candidates after first pass (or all dropped), generic anchors with keyword context
    if (not all_candidates or not internships) and generic_pool:
        rescue_candidates = generic_pool[:10]
        added = 0
        for candidate in rescue_candidates:
            if max_per_source and len(internships) >= max_per_source:
                break
            detail_url = candidate['url']
            if normalize_url(detail_url) == normalize_url(source_url):
                continue
            if not (same_registrable_domain(detail_url, source_url) or _detail_domain_ok(detail_url)):
                continue
            detail_html, derr = _fetch_detail(detail_url, render_js, errors, source_url)
            if not detail_html:
                continue
            heading, detail_text, check_text, detail_title = build_from_detail(candidate, detail_html)
            if not is_internship(check_text):
                continue
            if len(detail_text.strip()) < 80:
                dropped_short += 1
                notes.append(f"Dropped short-detail rescue candidate {detail_url}: cleaned text {len(detail_text.strip())} chars < 80")
                continue
            title = heading.strip()[:200] if heading and len(heading.strip()) >= 5 and heading.strip().lower() not in GENERIC_ANCHOR_TEXTS else candidate['title']
            if title.lower() in GENERIC_ANCHOR_TEXTS or len(title) < 5:
                # derive a title from first line of detail text
                first_line = detail_text.splitlines()[0] if detail_text.splitlines() else ''
                title = first_line[:200] if len(first_line) >= 5 else 'Internship Position'
            if not is_internship(title) and not is_internship(detail_title):
                notes.append(f"Dropped rescue candidate failing detail-title gate: title={title!r} detail_title={detail_title!r}")
                continue
            if not title_ok(title, candidate.get('context') or ''):
                continue
            full_text = f"{title} {detail_text}"
            _inv = build_internship(title, company_name, source_name, source_url, detail_url, full_text, location_text=detail_text, description_text=detail_text[:4000])
            _inv['_detail_title'] = detail_title
            internships.append(_inv)
            added += 1
        if added:
            notes.append(f"Rescue pass accepted {added} generic-anchor candidate(s)")

    if dropped_generic:
        notes.append(f"Dropped {dropped_generic} generic-anchor candidate(s) failing detail keyword check")
    if dropped_short:
        notes.append(f"Dropped {dropped_short} candidate(s) with detail text <80 chars")
    errors.extend(notes)
    if max_per_source:
        internships = internships[:max_per_source]
    return internships, errors


def scrape_source(source, max_per_source=0):
    """Dispatch by type. Unknown type = recorded error, continue."""
    stype = (source.get('type') or 'html').lower()
    sname = source.get('name', '')
    surl = source.get('url', '')
    if stype == 'ats_json':
        site = source.get('lever_site') or (urlparse(surl).path.strip('/').split('/')[0] if surl else '') or sname.lower().split(' ')[0]
        return parse_lever_json(site, surl, source=source, max_per_source=max_per_source)
    elif stype == 'ashby_json':
        return parse_ashby_json(source, max_per_source=max_per_source)
    elif stype == 'ashby_html':
        internships, errors = parse_ashby_json(source, max_per_source=max_per_source)
        if internships:
            return internships, errors
        fallback, ferr = parse_ashby_html(sname, surl)
        if fallback:
            return fallback, errors + ferr
        return fallback, errors + ferr
    elif stype == 'greenhouse_json':
        return parse_greenhouse_json(source, max_per_source=max_per_source)
    elif stype == 'workable_json':
        return parse_workable_json(source, max_per_source=max_per_source)
    elif stype == 'smartrecruiters_json':
        return parse_smartrecruiters_json(source, max_per_source=max_per_source)
    elif stype in ('html', 'html_js', 'website'):
        return parse_html_generic(sname, surl, source=source, max_per_source=max_per_source)
    else:
        return [], [f"Unknown source type: {stype}"]

def dedupe_key(company_name, title):
    return (re.sub(r'\s+', ' ', (company_name or '').lower().strip()),
            re.sub(r'\W+', '', (title or '').lower().strip())[:50])


def dedupe_internships(internships, existing_urls, existing_keys):
    """Returns (unique_list, skipped_count). Batch + preloaded DB dedupe on both keys."""
    seen_urls = set(existing_urls or set())
    seen_keys = set(existing_keys or set())
    result = []
    skipped = 0
    for inv in internships:
        nurl = normalize_url(inv.get('source_url')) if inv.get('source_url') else None
        key = dedupe_key(inv.get('company_name', ''), inv.get('title', ''))
        if (nurl and nurl in seen_urls) or key in seen_keys:
            skipped += 1
            continue
        if nurl:
            seen_urls.add(nurl)
        seen_keys.add(key)
        result.append(inv)
    return result, skipped


def deduplicate(internships, existing_urls, existing_keys=None):
    # Backwards-compatible wrapper (existing_urls may be a set of urls and/or keys)
    urls = set()
    keys = set(existing_keys or set())
    if existing_urls:
        for u in existing_urls:
            if isinstance(u, tuple):
                keys.add(u)
            else:
                urls.add(u)
                n = normalize_url(u)
                if n:
                    urls.add(n)
    result, _skipped = dedupe_internships(internships, urls, keys)
    return result


def _deadline_date(inv):
    try:
        return date.fromisoformat(str(inv.get('deadline', ''))[:10])
    except Exception:
        return None


def quality_gate_v2(internships, is_trusted):
    approved = []
    pending = []
    threshold = today_bd() + timedelta(days=2)
    for inv in internships:
        inv['source_is_trusted'] = bool(is_trusted)
        has_title = bool(inv.get('title'))
        has_company = bool(inv.get('company_name'))
        has_apply = bool(inv.get('apply_link') or inv.get('apply_email'))
        if is_trusted and has_title and has_company and has_apply:
            inv['status'] = 'approved'
            inv['is_verified'] = True
            approved.append(inv)
            continue
        d = _deadline_date(inv)
        deadline_ok = bool(inv.get('_deadline_found')) and d is not None and d >= threshold
        apply_ok = bool(inv.get('apply_link')) and str(inv.get('apply_link')).startswith('http')
        desc_ok = len(inv.get('description') or '') >= 120
        title_ok = is_internship(inv.get('title') or '')
        if title_ok and apply_ok and deadline_ok and desc_ok:
            inv['status'] = 'approved'
            inv['is_verified'] = False
            approved.append(inv)
        else:
            inv['status'] = 'pending'
            inv['is_verified'] = False
            pending.append(inv)
    return approved, pending


def quality_gate(internships, is_trusted):
    return quality_gate_v2(internships, is_trusted)


def seed_scrape_sources():
    """Sync JSON sources to DB: update existing (url/type/is_trusted), insert missing, deactivate legacy not in JSON."""
    supabase = get_supabase()
    json_names = {s.get('name') for s in SOURCES if s.get('name')}
    for source in SOURCES:
        try:
            existing = supabase.table('scrape_sources').select('id').eq('name', source['name']).execute()
            if existing.data:
                supabase.table('scrape_sources').update({
                    'url': source['url'],
                    'type': source.get('type', 'html'),
                    'is_trusted': source.get('is_trusted', False),
                }).eq('name', source['name']).execute()
                continue
            supabase.table('scrape_sources').insert({
                'name': source['name'],
                'url': source['url'],
                'type': source.get('type', 'html'),
                'is_active': True,
                'is_trusted': source.get('is_trusted', False),
            }).execute()
        except Exception as e:
            print(f"  WARNING: Could not sync scrape source '{source['name']}': {e}")
    try:
        all_rows = supabase.table('scrape_sources').select('id,name,is_active').execute()
        for row in (all_rows.data or []):
            if row.get('name') not in json_names and row.get('is_active') is not False:
                supabase.table('scrape_sources').update({'is_active': False}).eq('id', row['id']).execute()
    except Exception as e:
        print(f"  WARNING: Could not deactivate legacy scrape sources: {e}")


def merge_source_row(db_row, json_by_name):
    raw = json_by_name.get(db_row.get('name')) or {}
    merged = {
        'name': db_row.get('name') or raw.get('name'),
        'url': db_row.get('url') or raw.get('url'),
        'type': db_row.get('type') or raw.get('type', 'html'),
        'is_trusted': db_row.get('is_trusted', raw.get('is_trusted', False)),
    }
    for key in EXTRA_SOURCE_KEYS:
        if key in raw:
            merged[key] = raw[key]
        elif key in db_row and db_row.get(key) is not None:
            merged[key] = db_row[key]
    # DB row may carry render_js etc. in future columns; DB wins core fields above
    return merged


def load_db_sources():
    supabase = get_supabase()
    rows = []
    start = 0
    while True:
        end = start + 999
        result = supabase.table('scrape_sources').select('*').eq('is_active', True).range(start, end).execute()
        batch = result.data or []
        rows.extend(batch)
        if len(batch) < 1000:
            break
        start += 1000
    return rows


def load_live_sources():
    """Seed first, then DB active sources merged with JSON extras; fallback to JSON."""
    seed_scrape_sources()
    json_by_name = {s.get('name'): s for s in SOURCES if s.get('name')}
    try:
        db_rows = load_db_sources()
    except Exception as e:
        print(f"  WARNING: DB source load failed ({e}); falling back to JSON sources")
        return [dict(s) for s in SOURCES]
    if not db_rows:
        return [dict(s) for s in SOURCES]
    return [merge_source_row(row, json_by_name) for row in db_rows]


def preload_existing():
    """Paginated preload of source_urls + (company,title) keys (all except rejected)."""
    supabase = get_supabase()
    existing_urls = set()
    existing_keys = set()
    start = 0
    while True:
        end = start + 999
        try:
            result = (supabase.table('internships')
                      .select('source_url,company_name,title')
                      .neq('status', 'rejected')
                      .range(start, end).execute())
        except Exception:
            # fall back without status filter if neq unsupported on enum column shape
            result = (supabase.table('internships')
                      .select('source_url,company_name,title')
                      .range(start, end).execute())
        batch = result.data or []
        for r in batch:
            if r.get('source_url'):
                n = normalize_url(r['source_url'])
                if n:
                    existing_urls.add(n)
                existing_urls.add(r['source_url'])
            existing_keys.add(dedupe_key(r.get('company_name', ''), r.get('title', '')))
        if len(batch) < 1000:
            break
        start += 1000
    return existing_urls, existing_keys


def record_scrape_run(source_name, started_at, finished_at, found, inserted, skipped, errors, status):
    supabase = get_supabase()
    try:
        supabase.table('scrape_runs').insert({
            'source_name': source_name,
            'started_at': started_at.isoformat(),
            'finished_at': finished_at.isoformat() if finished_at else None,
            'found': found,
            'inserted': inserted,
            'skipped_duplicates': skipped,
            'errors': errors,
            'status': status,
        }).execute()
    except Exception as e:
        print(f"  WARNING: Could not record scrape run for '{source_name}': {e}")


def auto_expire():
    supabase = get_supabase()
    today = today_bd().isoformat()
    try:
        result = supabase.table('internships').update({
            'status': 'expired',
        }).eq('status', 'approved').lt('deadline', today).execute()
        count = len(result.data) if result.data else 0
        if count > 0:
            print(f"  Auto-expired {count} internships with past deadlines")
    except Exception as e:
        print(f"  WARNING: Auto-expire failed: {e}")


def insert_internship(inv):
    """Insert a single internship into Supabase. Returns True on success."""
    supabase = get_supabase()
    try:
        company_slug = ensure_company(inv['company_name'], is_trusted=bool(inv.get('source_is_trusted', False)))
        if not company_slug:
            return False
        supabase.table('internships').insert({
            'title': inv['title'],
            'company_name': inv['company_name'],
            'company_slug': company_slug,
            'company_logo_url': None,
            'company_email': inv.get('apply_email'),
            'category': inv['category'],
            'department': inv['department'],
            'location': inv['location'],
            'division': inv['location'],
            'work_mode': inv['work_mode'],
            'is_paid': inv['is_paid'],
            'stipend': inv.get('stipend') or '',
            'duration': inv.get('duration') or '3 months',
            'deadline': inv['deadline'],
            'description': inv.get('description', ''),
            'requirements': inv.get('requirements', []),
            'responsibilities': inv.get('responsibilities', []),
            'apply_link': inv.get('apply_link'),
            'apply_email': inv.get('apply_email'),
            'source': 'scraped',
            'source_name': inv.get('source_name'),
            'source_url': inv.get('source_url'),
            'status': inv['status'],
            'is_verified': inv['is_verified'],
            'is_featured': False,
            'is_sample': False,
            'scraped_at': now_iso(),
        }).execute()
        return True
    except Exception as e:
        print(f"    INSERT ERROR: {e}")
        return False

def filter_sources(sources, substr):
    if not substr:
        return list(sources)
    needle = substr.lower()
    return [s for s in sources if needle in (s.get('name') or '').lower()]


def run_dry_run(sources, max_per_source):
    print(f"InternBD Scraper DRY-RUN - {now_iso()} (no DB writes, no Supabase client)")
    print(f"Sources to scrape: {len(sources)}")
    print()
    total_candidates = 0
    total_approved = 0
    total_pending = 0
    for source in sources:
        sname = source.get('name', '')
        stype = source.get('type', 'html')
        is_trusted = source.get('is_trusted', False)
        print(f"  Scraping: {sname} ({stype})")
        try:
            internships, errors = scrape_source(source, max_per_source=max_per_source)
        except Exception as e:
            internships, errors = [], [f"Unexpected error: {e}"]
        if max_per_source:
            internships = internships[:max_per_source]
        approved, pending = quality_gate_v2(internships, is_trusted)
        # map id->status for print order stability
        status_by_id = {}
        for inv in approved:
            status_by_id[id(inv)] = 'approved'
        for inv in pending:
            status_by_id[id(inv)] = 'pending'
        print(f"    candidates found: {len(internships)} (approved={len(approved)} pending={len(pending)} errors={len(errors)})")
        for inv in internships:
            print(f"      - title={inv.get('title')} | company={inv.get('company_name')} | source_url={inv.get('source_url')} | status={status_by_id.get(id(inv), inv.get('status'))} verified={inv.get('is_verified')} deadline={inv.get('deadline')} deadline_found={inv.get('_deadline_found')}")
        for err in errors:
            print(f"      ! error/note: {err}")
        total_candidates += len(internships)
        total_approved += len(approved)
        total_pending += len(pending)
    print()
    print("=" * 70)
    print(f"DRY-RUN totals: candidates={total_candidates} would-be approved={total_approved} would-be pending={total_pending}")
    return 0


def main(argv=None):
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    try:
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    parser = argparse.ArgumentParser(description='InternBD scraper')
    parser.add_argument('--dry-run', action='store_true', help='No DB writes; JSON sources only; exit 0')
    parser.add_argument('--source', default=None, help='Filter sources by name substring (case-insensitive)')
    parser.add_argument('--max-per-source', type=int, default=0, help='Max candidates/detail fetches per source (0=unlimited)')
    args = parser.parse_args(argv)
    max_per_source = args.max_per_source or 0

    if args.dry_run:
        sources = filter_sources([dict(s) for s in SOURCES], args.source)
        if args.source and not sources:
            print(f"No sources match --source {args.source!r}")
        return run_dry_run(sources, max_per_source)

    # Live mode requires credentials; lazy client creation
    cfg = get_config()
    if not cfg.get('NEXT_PUBLIC_SUPABASE_URL') or not cfg.get('SUPABASE_SERVICE_ROLE_KEY'):
        print("ERROR: Missing Supabase credentials (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)")
        return 1
    try:
        get_supabase()
    except Exception as e:
        print(f"ERROR: Could not create Supabase client: {e}")
        return 1

    print(f"InternBD Scraper - {now_iso()}")
    sources = load_live_sources()
    sources = filter_sources(sources, args.source)
    print(f"Sources to scrape: {len(sources)}")
    print()
    if args.source and not sources:
        print(f"No sources match --source {args.source!r}")
        return 1 if False else 0

    auto_expire()

    try:
        existing_urls, existing_keys = preload_existing()
    except Exception as e:
        print(f"  WARNING: Could not preload existing internships: {e}")
        existing_urls, existing_keys = set(), set()

    results_table = []
    total_found = 0
    total_inserted_approved = 0
    total_inserted_pending = 0
    total_skipped = 0
    total_failures = 0
    sources_attempted = 0

    for source in sources:
        sources_attempted += 1
        started = datetime.now(timezone.utc)
        source_type = source.get('type', 'html')
        source_name = source.get('name', '')
        is_trusted = source.get('is_trusted', False)
        print(f"  Scraping: {source_name} ({source_type})")
        try:
            internships, errors = scrape_source(source, max_per_source=max_per_source)
        except Exception as e:
            internships, errors = [], [f"Unexpected error: {e}"]
            print(f"    ERROR: {e}")
        if max_per_source:
            internships = internships[:max_per_source]

        finished = datetime.now(timezone.utc)
        found = len(internships)
        total_found += found

        deduped, skipped = dedupe_internships(internships, existing_urls, existing_keys)
        total_skipped += skipped

        approved, pending = quality_gate_v2(deduped, is_trusted)

        inserted_approved = 0
        inserted_pending = 0
        insert_failures = 0
        for inv in approved:
            if insert_internship(inv):
                inserted_approved += 1
                n = normalize_url(inv.get('source_url')) if inv.get('source_url') else None
                if n:
                    existing_urls.add(n)
                if inv.get('source_url'):
                    existing_urls.add(inv['source_url'])
                existing_keys.add(dedupe_key(inv.get('company_name', ''), inv.get('title', '')))
            else:
                insert_failures += 1
        for inv in pending:
            if insert_internship(inv):
                inserted_pending += 1
                n = normalize_url(inv.get('source_url')) if inv.get('source_url') else None
                if n:
                    existing_urls.add(n)
                if inv.get('source_url'):
                    existing_urls.add(inv['source_url'])
                existing_keys.add(dedupe_key(inv.get('company_name', ''), inv.get('title', '')))
            else:
                insert_failures += 1
        total_inserted_approved += inserted_approved
        total_inserted_pending += inserted_pending
        total_failures += insert_failures
        total_inserted = inserted_approved + inserted_pending
        errors_int = len(errors) + insert_failures

        cfgNow = get_config()
        TELEGRAM_BOT_TOKEN = cfgNow.get('TELEGRAM_BOT_TOKEN')
        TELEGRAM_CHANNEL_ID = cfgNow.get('TELEGRAM_CHANNEL_ID')
        if TELEGRAM_BOT_TOKEN and TELEGRAM_CHANNEL_ID and inserted_approved > 0:
            try:
                for inv in approved[:5]:
                    message = f"""🆕 <b>{inv.get('title', 'Internship')}</b>
🏢 {inv.get('company_name', 'Unknown Company')}
📍 {inv.get('location', 'Bangladesh')}
💰 {inv.get('stipend', 'Not specified')}
🔗 Apply: {inv.get('apply_link', inv.get('source_url', ''))}

#Internship #Bangladesh #InternBD"""
                    requests.post(
                        f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage",
                        json={"chat_id": TELEGRAM_CHANNEL_ID, "text": message, "parse_mode": "HTML", "disable_web_page_preview": False},
                        timeout=10,
                    )
            except Exception as e:
                print(f"    Telegram post error: {e}")

        status = 'completed_with_errors' if errors_int else 'completed'
        record_scrape_run(source_name, started, finished, found, total_inserted, skipped, errors_int, status)
        results_table.append({
            'source': source_name, 'type': source_type, 'status': status, 'found': found,
            'inserted_approved': inserted_approved, 'inserted_pending': inserted_pending,
            'inserted': total_inserted, 'skipped': skipped, 'errors': errors_int, 'failures': insert_failures,
        })
        print(f"    Found: {found}, Inserted approved: {inserted_approved}, pending: {inserted_pending}, Skipped dup: {skipped}, Failures: {insert_failures}, Errors: {errors_int}")
        for err in errors[:10]:
            print(f"      ! {err}")
        time.sleep(REQUEST_DELAY)

    print()
    print("=" * 70)
    print(f"{'Source':<40} {'Type':<12} {'Status':<22} {'Found':<6} {'Appr':<5} {'Pend':<5} {'Skip':<6} {'Err':<5}")
    print("-" * 70)
    for r in results_table:
        print(f"{str(r['source'])[:40]:<40} {str(r['type'])[:12]:<12} {r['status']:<22} {r['found']:<6} {r['inserted_approved']:<5} {r['inserted_pending']:<5} {r['skipped']:<6} {r['errors']:<5}")
    print("=" * 70)
    print(f"Total found: {total_found}")
    print(f"Total inserted approved: {total_inserted_approved}")
    print(f"Total inserted pending: {total_inserted_pending}")
    print(f"Total skipped (duplicates): {total_skipped}")
    print(f"Total insert failures: {total_failures}")

    try:
        result = get_supabase().table('internships').select('*', count='exact').eq('status', 'approved').execute()
        print(f"Approved internships in DB: {result.count}")
    except Exception as e:
        print(f"Could not verify final count: {e}")

    if total_found == 0 and sources_attempted > 0:
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
