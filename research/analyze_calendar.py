#!/usr/bin/env python3
"""
Analyze calendar events with PJ
"""

import sqlite3
import re
from collections import Counter, defaultdict
from datetime import datetime

CALENDAR_DB = "/Users/marcosevilla/Library/Group Containers/group.com.apple.calendar/Calendar.sqlitedb"
PJ_EMAIL = "pdevkota%"

conn = sqlite3.connect(CALENDAR_DB)
cursor = conn.cursor()

# Get all events with PJ
query = """
SELECT DISTINCT
    ci.ROWID,
    datetime(ci.start_date + 978307200, 'unixepoch', 'localtime') as start_dt,
    datetime(ci.end_date + 978307200, 'unixepoch', 'localtime') as end_dt,
    ci.summary,
    l.title as location,
    ci.all_day,
    c.title as calendar_name
FROM CalendarItem ci
JOIN Participant p ON p.owner_id = ci.ROWID
LEFT JOIN Location l ON ci.location_id = l.ROWID
LEFT JOIN Calendar c ON ci.calendar_id = c.ROWID
WHERE p.email LIKE ?
  AND ci.start_date > 0
ORDER BY ci.start_date
"""

cursor.execute(query, (PJ_EMAIL,))
events = cursor.fetchall()

print("="*70)
print("CALENDAR EVENTS WITH PJ")
print("="*70)
print(f"\nTotal events found: {len(events)}")

# Parse events
parsed_events = []
for row in events:
    rowid, start_dt, end_dt, summary, location, all_day, calendar = row
    if start_dt:
        try:
            dt = datetime.strptime(start_dt, '%Y-%m-%d %H:%M:%S')
            parsed_events.append({
                'id': rowid,
                'start': dt,
                'end_str': end_dt,
                'summary': summary or '',
                'location': location or '',
                'all_day': all_day,
                'calendar': calendar or '',
                'year': dt.year,
                'month': dt.strftime('%Y-%m')
            })
        except:
            pass

print(f"Parsed events: {len(parsed_events)}")

# Filter to past events (up to today)
today = datetime.now()
past_events = [e for e in parsed_events if e['start'] <= today]
future_events = [e for e in parsed_events if e['start'] > today]

print(f"Past events: {len(past_events)}")
print(f"Future events: {len(future_events)}")

# Date range
if past_events:
    earliest = min(e['start'] for e in past_events)
    latest = max(e['start'] for e in past_events)
    print(f"\nDate range (past): {earliest.strftime('%Y-%m-%d')} to {latest.strftime('%Y-%m-%d')}")

# Categorization keywords
categories = {
    'Concerts & Music': ['concert', 'show', 'tour', 'live', 'festival', 'coachella', 'outside lands',
                         'skrillex', 'fisher', 'sabrina', 'charli', 'olivia', 'beyonce', 'taylor',
                         'portola', 'dj', 'rave', 'club', 'chase center', 'arena', 'amphitheatre',
                         'bill graham', 'warfield', 'fillmore', 'greek', 'shoreline', 'red rocks',
                         'msg', 'madison square', 'hollywood bowl', 'kpop', 'bts', 'blackpink'],
    'Flights & Travel': ['flight', 'fly', 'airport', 'united', 'alaska', 'delta', 'american',
                         'southwest', 'jetblue', 'sfo', 'lax', 'jfk', 'ewr', 'boarding'],
    'Theater & Shows': ['theater', 'theatre', 'broadway', 'musical', 'play', 'opera', 'ballet',
                        'moulin rouge', 'hamilton', 'wicked', 'phantom', 'orpheum', 'curran',
                        'golden gate theatre', 'castro theatre', 'drag', 'comedy', 'stand-up'],
    'Movies': ['movie', 'film', 'cinema', 'amc', 'alamo', 'imax', 'screening', 'premiere',
               'ticket to', 'your ticket'],
    'Weddings': ['wedding', 'ceremony', 'reception', 'rehearsal dinner', 'bridal', 'bachelor',
                 'bachelorette', 'engagement'],
    'Dining': ['dinner', 'lunch', 'brunch', 'breakfast', 'restaurant', 'reservation', 'resy',
               'angler', 'rich table', 'nopa', 'state bird', 'lazy bear', 'atelier crenn',
               'benu', 'saison', 'quince', 'coi'],
    'Sports': ['game', 'warriors', 'giants', '49ers', 'niners', 'a\'s', 'oakland', 'chase center',
               'oracle', 'levi\'s', 'tennis', 'bnp', 'us open', 'wimbledon'],
    'Hotels & Stays': ['hotel', 'stay:', 'airbnb', 'check-in', 'check-out', 'resort', 'inn'],
    'Family': ['sevilla', 'family', 'mom', 'dad', 'christmas', 'thanksgiving', 'easter',
               'birthday', 'kauai', 'josh'],
    'Pride & LGBTQ+': ['pride', 'drag', 'rupaul', 'drag race', 'lgbtq', 'queer', 'gay'],
}

def categorize_event(event):
    """Categorize an event based on summary and location"""
    text = (event['summary'] + ' ' + event['location']).lower()

    matched_categories = []
    for cat, keywords in categories.items():
        for kw in keywords:
            if kw.lower() in text:
                matched_categories.append(cat)
                break

    if not matched_categories:
        return ['Other']
    return matched_categories

# Categorize all past events
category_counts = Counter()
events_by_category = defaultdict(list)
yearly_counts = Counter()
monthly_counts = Counter()

for event in past_events:
    cats = categorize_event(event)
    for cat in cats:
        category_counts[cat] += 1
        events_by_category[cat].append(event)
    yearly_counts[event['year']] += 1
    monthly_counts[event['month']] += 1

print("\n" + "-"*70)
print("EVENTS BY CATEGORY")
print("-"*70)
for cat, count in category_counts.most_common():
    print(f"  {cat}: {count}")

print("\n" + "-"*70)
print("EVENTS BY YEAR")
print("-"*70)
for year in sorted(yearly_counts.keys()):
    count = yearly_counts[year]
    bar = '█' * (count // 5)
    print(f"  {year}: {count:>4} {bar}")

print("\n" + "-"*70)
print("2024 MONTHLY BREAKDOWN")
print("-"*70)
for month in sorted([m for m in monthly_counts.keys() if m.startswith('2024')]):
    count = monthly_counts[month]
    bar = '█' * (count // 2)
    print(f"  {month}: {count:>3} {bar}")

print("\n" + "-"*70)
print("2025 MONTHLY BREAKDOWN")
print("-"*70)
for month in sorted([m for m in monthly_counts.keys() if m.startswith('2025')]):
    count = monthly_counts[month]
    bar = '█' * (count // 2)
    print(f"  {month}: {count:>3} {bar}")

# List events by category (2024-2025)
recent_events = [e for e in past_events if e['year'] >= 2024]

print("\n" + "="*70)
print("DETAILED EVENT LIST BY CATEGORY (2024-2025)")
print("="*70)

for cat in ['Concerts & Music', 'Flights & Travel', 'Theater & Shows', 'Movies',
            'Weddings', 'Dining', 'Sports', 'Hotels & Stays', 'Family', 'Pride & LGBTQ+']:
    cat_events = [e for e in recent_events if cat in categorize_event(e)]
    if cat_events:
        print(f"\n--- {cat.upper()} ({len(cat_events)} events) ---")
        for e in sorted(cat_events, key=lambda x: x['start']):
            date = e['start'].strftime('%Y-%m-%d')
            loc = e['location'][:40] + '...' if len(e['location']) > 40 else e['location']
            print(f"  {date}: {e['summary'][:50]}")
            if loc:
                print(f"           @ {loc}")

# Future events preview
print("\n" + "="*70)
print("UPCOMING EVENTS WITH PJ (Future)")
print("="*70)
for e in sorted(future_events, key=lambda x: x['start'])[:15]:
    date = e['start'].strftime('%Y-%m-%d')
    print(f"  {date}: {e['summary']}")

# Summary stats
print("\n" + "="*70)
print("SUMMARY")
print("="*70)

concerts = len([e for e in past_events if 'Concerts & Music' in categorize_event(e)])
flights = len([e for e in past_events if 'Flights & Travel' in categorize_event(e)])
theater = len([e for e in past_events if 'Theater & Shows' in categorize_event(e)])
movies = len([e for e in past_events if 'Movies' in categorize_event(e)])
weddings = len([e for e in past_events if 'Weddings' in categorize_event(e)])
dining = len([e for e in past_events if 'Dining' in categorize_event(e)])

print(f"""
Total events with PJ: {len(past_events)}
  - Concerts & Music: {concerts}
  - Flights: {flights}
  - Theater & Shows: {theater}
  - Movies: {movies}
  - Weddings: {weddings}
  - Dining: {dining}

Years together in calendar: {max(yearly_counts.keys()) - min(yearly_counts.keys()) + 1}
First event: {min(e['start'] for e in past_events).strftime('%Y-%m-%d')}
Most recent: {max(e['start'] for e in past_events).strftime('%Y-%m-%d')}
""")

conn.close()
