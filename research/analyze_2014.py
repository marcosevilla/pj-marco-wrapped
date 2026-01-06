#!/usr/bin/env python3
"""
Analyze 2014 messages and compare to 2025
"""

import sqlite3
import os
import re
from collections import Counter, defaultdict
from datetime import datetime

MESSAGES_DB = os.path.expanduser('~/Library/Messages/chat.db')

def extract_text_from_attributed_body(attributed_body):
    if not attributed_body:
        return None
    try:
        body_str = attributed_body.decode('utf-8', errors='ignore')
        match = re.search(r'NSString.{1,20}?(.{2,500}?)(?:NSDictionary|NSNumber|$)', body_str)
        if match:
            text = match.group(1)
            text = re.sub(r'[\x00-\x1f]', '', text)
            text = text.strip()
            if len(text) > 1:
                return text
    except:
        pass
    return None

def is_reaction(text):
    if not text:
        return True
    curly_quote = '\u201c'
    reaction_starts = [
        f'Loved {curly_quote}', f'Liked {curly_quote}', f'Laughed at {curly_quote}',
        f'Emphasized {curly_quote}', f'Questioned {curly_quote}', f'Disliked {curly_quote}',
        'Loved "', 'Liked "', 'Laughed at "', 'Emphasized "', 'Questioned "', 'Disliked "'
    ]
    return any(text.startswith(r) for r in reaction_starts)

conn = sqlite3.connect(MESSAGES_DB)
cursor = conn.cursor()

# First, check the date range of the database
print("="*70)
print("DATABASE DATE RANGE CHECK")
print("="*70)

cursor.execute("""
SELECT
    MIN(datetime(date/1000000000 + 978307200, 'unixepoch', 'localtime')),
    MAX(datetime(date/1000000000 + 978307200, 'unixepoch', 'localtime'))
FROM message
WHERE date > 0
""")
date_range = cursor.fetchone()
print(f"Earliest message: {date_range[0]}")
print(f"Latest message: {date_range[1]}")

# Check for 2014 specifically
cursor.execute("""
SELECT COUNT(*) FROM message
WHERE datetime(date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2014-01-01'
  AND datetime(date/1000000000 + 978307200, 'unixepoch', 'localtime') < '2015-01-01'
""")
count_2014 = cursor.fetchone()[0]
print(f"\nMessages in 2014: {count_2014}")

# Check yearly counts
print("\n" + "-"*70)
print("MESSAGES BY YEAR")
print("-"*70)

cursor.execute("""
SELECT
    strftime('%Y', datetime(date/1000000000 + 978307200, 'unixepoch', 'localtime')) as year,
    COUNT(*) as count
FROM message
WHERE date > 0
GROUP BY year
ORDER BY year
""")

for year, count in cursor.fetchall():
    bar = '█' * (count // 10000)
    print(f"  {year}: {count:>7,} {bar}")

conn.close()
