#!/usr/bin/env python3
"""
Analyze links shared in 2025 conversations
"""

import re
from collections import Counter, defaultdict
from urllib.parse import urlparse

INPUT_FILE = '/Users/marcosevilla/Claude-Projects/pj-marco-wrapped/research/stats/conversation_2024_2025.txt'

def load_messages():
    """Load messages from the text file"""
    messages = []
    current_date = None

    with open(INPUT_FILE, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()

            if line.startswith('=') and len(line) > 10:
                continue
            if re.match(r'^\d{4}-\d{2}-\d{2}$', line):
                current_date = line
                continue

            match = re.match(r'\[(\d{2}:\d{2})\] (You|PJ): (.+)', line)
            if match and current_date:
                time, sender, text = match.groups()
                timestamp = f"{current_date} {time}"
                messages.append({
                    'timestamp': timestamp,
                    'sender': sender,
                    'text': text,
                    'is_from_me': sender == 'You'
                })

    return messages

def extract_links(text):
    """Extract all URLs from text"""
    url_pattern = r'https?://[^\s<>"{}|\\^`\[\]]+'
    return re.findall(url_pattern, text)

def get_domain(url):
    """Extract domain from URL"""
    try:
        parsed = urlparse(url)
        domain = parsed.netloc.lower()
        # Remove www. prefix
        if domain.startswith('www.'):
            domain = domain[4:]
        return domain
    except:
        return None

def categorize_link(url, domain):
    """Categorize a link by type"""
    url_lower = url.lower()

    if 'tiktok' in domain or 'vm.tiktok' in url_lower:
        return 'TikTok'
    elif 'x.com' in domain or 'twitter.com' in domain:
        return 'X/Twitter'
    elif 'instagram.com' in domain:
        return 'Instagram'
    elif 'youtube.com' in domain or 'youtu.be' in domain:
        return 'YouTube'
    elif 'spotify.com' in domain:
        return 'Spotify'
    elif 'reddit.com' in domain:
        return 'Reddit'
    elif 'doordash.com' in domain:
        return 'DoorDash'
    elif 'ubereats.com' in domain:
        return 'Uber Eats'
    elif 'yelp.com' in domain:
        return 'Yelp'
    elif 'google.com' in domain and 'maps' in url_lower:
        return 'Google Maps'
    elif 'apple.com' in domain and 'maps' in url_lower:
        return 'Apple Maps'
    elif 'airbnb' in domain or 'abnb.me' in domain:
        return 'Airbnb'
    elif 'amazon.com' in domain or 'amzn' in domain:
        return 'Amazon'
    elif 'stubhub.com' in domain:
        return 'StubHub'
    elif 'ticketmaster.com' in domain:
        return 'Ticketmaster'
    elif 'opentable.com' in domain or 'resy.com' in domain:
        return 'Restaurant Booking'
    elif 'news' in domain or 'nytimes' in domain or 'cnn' in domain:
        return 'News'
    else:
        return 'Other'

def main():
    print("Loading messages...")
    messages = load_messages()

    # Filter to 2025
    msgs_2025 = [m for m in messages if m['timestamp'].startswith('2025')]
    print(f"2025 messages: {len(msgs_2025)}")

    # Extract links
    you_links = []
    pj_links = []
    you_domains = Counter()
    pj_domains = Counter()
    you_categories = Counter()
    pj_categories = Counter()

    for m in msgs_2025:
        links = extract_links(m['text'])
        for link in links:
            domain = get_domain(link)
            category = categorize_link(link, domain or '')

            if m['is_from_me']:
                you_links.append((link, domain, category))
                if domain:
                    you_domains[domain] += 1
                you_categories[category] += 1
            else:
                pj_links.append((link, domain, category))
                if domain:
                    pj_domains[domain] += 1
                pj_categories[category] += 1

    print("\n" + "="*60)
    print("LINKS SHARED IN 2025")
    print("="*60)

    print(f"\nTotal links shared:")
    print(f"  You: {len(you_links)}")
    print(f"  PJ: {len(pj_links)}")
    print(f"  Combined: {len(you_links) + len(pj_links)}")

    print("\n" + "-"*60)
    print("BY CATEGORY")
    print("-"*60)

    all_categories = set(you_categories.keys()) | set(pj_categories.keys())
    category_totals = [(cat, you_categories.get(cat, 0) + pj_categories.get(cat, 0))
                       for cat in all_categories]
    category_totals.sort(key=lambda x: -x[1])

    print(f"\n{'Category':<20} {'You':>8} {'PJ':>8} {'Total':>8}")
    print("-" * 48)
    for cat, total in category_totals:
        you_count = you_categories.get(cat, 0)
        pj_count = pj_categories.get(cat, 0)
        print(f"{cat:<20} {you_count:>8} {pj_count:>8} {total:>8}")

    print(f"\n{'TOTAL':<20} {len(you_links):>8} {len(pj_links):>8} {len(you_links)+len(pj_links):>8}")

    print("\n" + "-"*60)
    print("TOP DOMAINS (Combined)")
    print("-"*60)

    all_domains = Counter()
    all_domains.update(you_domains)
    all_domains.update(pj_domains)

    for domain, count in all_domains.most_common(20):
        you_count = you_domains.get(domain, 0)
        pj_count = pj_domains.get(domain, 0)
        print(f"  {domain}: {count} (You: {you_count}, PJ: {pj_count})")

    print("\n" + "-"*60)
    print("YOUR TOP DOMAINS")
    print("-"*60)
    for domain, count in you_domains.most_common(10):
        print(f"  {domain}: {count}")

    print("\n" + "-"*60)
    print("PJ'S TOP DOMAINS")
    print("-"*60)
    for domain, count in pj_domains.most_common(10):
        print(f"  {domain}: {count}")

if __name__ == '__main__':
    main()
