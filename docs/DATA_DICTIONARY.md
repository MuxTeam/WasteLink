# Active data format

Storage is CSV/JSON, not a database. `data/processed/facilities.json` starts as `[]`; `FACILITY_FILE` may point to a CSV instead. Source ingestion is Person 1's Sprint 1 task.

Facility fields: `id`, `name`, `sector`, `latitude`, `longitude`, `evidence`. Evidence includes `source_url`, nullable `reporting_date`, `reliability` and `limitations`. Sourced records require an HTTP(S) URL. Coordinates are WGS84; null means unknown, never zero. CSV flattens evidence fields; limitations are separated by semicolons.

Keep raw data and private records outside Git. Fixtures remain visibly synthetic and separate. Future material/rule/scenario formats should extend the existing typed schemas only as actual features require them.
