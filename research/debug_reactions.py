#!/usr/bin/env python3
import sqlite3
import os

PHONE_NUMBER = '+13107452188'
MESSAGES_DB = os.path.expanduser('~/Library/Messages/chat.db')

conn = sqlite3.connect(MESSAGES_DB)
cursor = conn.cursor()

# Get reaction messages directly
query = '''
SELECT m.text
FROM message m
JOIN chat_message_join cmj ON m.rowid = cmj.message_id
JOIN chat c ON cmj.chat_id = c.rowid
WHERE c.chat_identifier = ?
  AND m.text LIKE 'Loved %'
LIMIT 5
'''

cursor.execute(query, (PHONE_NUMBER,))
for row in cursor.fetchall():
    text = row[0]
    print("Raw text:", repr(text))

    # Check the 7th character (should be quote)
    if len(text) > 6:
        print("7th char:", repr(text[6]))
        print("Ord of 7th char:", ord(text[6]))

    # Try different quote patterns
    pattern1 = 'Loved "'  # regular double quote
    pattern2 = 'Loved "'  # curly quote
    pattern3 = 'Loved "'  # other curly quote

    print("Starts with regular quote:", text.startswith(pattern1))
    print("Starts with curly quote:", text.startswith(pattern2))
    print()

conn.close()
