create or replace function lww() returns trigger language plpgsql as $$ begin if new.updated_at < old.updated_at then return null; end if; return new; end $$;
create table semesters(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, data jsonb not null default '{}', updated_at timestamptz not null default now(), deleted boolean not null default false,
 primary key(user_id,id));
create index on semesters(user_id,updated_at);
alter table semesters enable row level security;
create policy own on semesters for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create trigger lww before update on semesters for each row execute function lww();
alter publication supabase_realtime add table semesters;
create table subjects(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, data jsonb not null default '{}', updated_at timestamptz not null default now(), deleted boolean not null default false,
 primary key(user_id,id));
create index on subjects(user_id,updated_at);
alter table subjects enable row level security;
create policy own on subjects for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create trigger lww before update on subjects for each row execute function lww();
alter publication supabase_realtime add table subjects;
create table days(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, data jsonb not null default '{}', updated_at timestamptz not null default now(), deleted boolean not null default false,
 primary key(user_id,id),
 subject_id text generated always as (data->>'subjectId') stored,
 foreign key(user_id,subject_id) references subjects(user_id,id) on delete cascade);
create index on days(user_id,updated_at);
alter table days enable row level security;
create policy own on days for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create trigger lww before update on days for each row execute function lww();
alter publication supabase_realtime add table days;
create table subtasks(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, data jsonb not null default '{}', updated_at timestamptz not null default now(), deleted boolean not null default false,
 primary key(user_id,id),
 subject_id text generated always as (data->>'subjectId') stored,
 foreign key(user_id,subject_id) references subjects(user_id,id) on delete cascade);
create index on subtasks(user_id,updated_at);
alter table subtasks enable row level security;
create policy own on subtasks for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create trigger lww before update on subtasks for each row execute function lww();
alter publication supabase_realtime add table subtasks;
create table pomodoros(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, data jsonb not null default '{}', updated_at timestamptz not null default now(), deleted boolean not null default false,
 primary key(user_id,id),
 subject_id text generated always as (data->>'subjectId') stored,
 foreign key(user_id,subject_id) references subjects(user_id,id) on delete cascade);
create index on pomodoros(user_id,updated_at);
alter table pomodoros enable row level security;
create policy own on pomodoros for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create trigger lww before update on pomodoros for each row execute function lww();
alter publication supabase_realtime add table pomodoros;
create table topics(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, data jsonb not null default '{}', updated_at timestamptz not null default now(), deleted boolean not null default false,
 primary key(user_id,id),
 subject_id text generated always as (data->>'subjectId') stored,
 foreign key(user_id,subject_id) references subjects(user_id,id) on delete cascade);
create index on topics(user_id,updated_at);
alter table topics enable row level security;
create policy own on topics for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create trigger lww before update on topics for each row execute function lww();
alter publication supabase_realtime add table topics;
create table mistakes(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, data jsonb not null default '{}', updated_at timestamptz not null default now(), deleted boolean not null default false,
 primary key(user_id,id),
 subject_id text generated always as (data->>'subjectId') stored,
 foreign key(user_id,subject_id) references subjects(user_id,id) on delete cascade);
create index on mistakes(user_id,updated_at);
alter table mistakes enable row level security;
create policy own on mistakes for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create trigger lww before update on mistakes for each row execute function lww();
alter publication supabase_realtime add table mistakes;