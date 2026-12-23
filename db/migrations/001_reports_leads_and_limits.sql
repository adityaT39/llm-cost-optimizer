-- A saved report. It holds only what a shared link may show.
create table reports (
  id text primary key,
  workload jsonb not null,
  created_at timestamptz not null default now()
);

-- Private contact details, kept apart from the report they belong to.
create table leads (
  id bigint generated always as identity primary key,
  report_id text not null references reports (id),
  kind text not null check (kind in ('report', 'call', 'price-alert')),
  email text not null,
  company text,
  role text,
  spend_band text,
  -- What the report showed that day, so high-value leads are easy to find.
  monthly_savings numeric(14, 2) not null,
  created_at timestamptz not null default now()
);

create index leads_report_id on leads (report_id);

-- How often each visitor, address or service was used in one time window.
create table usage_counters (
  key text primary key,
  count integer not null,
  expires_at timestamptz not null
);

create index usage_counters_expires_at on usage_counters (expires_at);
