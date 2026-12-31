"""Agents that turn an official scheme page into rules a person can approve.

A drafter writes rules, code checks them against the page, and a tester who
never sees the rules writes people from the page alone. Where the two disagree
the drafter has to fix the rule or argue its case. Nothing here can change the
live rules except `review`, which needs a person at a terminal.
"""
