import requests
from django.core.management.base import BaseCommand
from f1app.models import Team, Driver, Circuit, Race


class Command(BaseCommand):
    help = 'Seeds the database with real F1 data from the Ergast API'

    def add_arguments(self, parser):
        parser.add_argument(
            '--season',
            type=int,
            default=2024,
            help='Season year to seed data for (default: 2024)'
        )

    def handle(self, *args, **options):
        season = options['season']
        self.stdout.write(
            self.style.WARNING(f'\n🏎️  Seeding F1 data for {season} season...\n')
        )

        self.seed_teams_and_drivers(season)
        self.seed_circuits_and_races(season)

        self.stdout.write(
            self.style.SUCCESS(f'\n✅ Done! F1 {season} data seeded successfully.\n')
        )

    # ─────────────────────────────────────────
    # TEAMS & DRIVERS
    # ─────────────────────────────────────────
    def seed_teams_and_drivers(self, season):
        self.stdout.write('📦 Fetching constructors...')

        url = f'https://api.jolpi.ca/ergast/f1/{season}/constructors/'
        res = requests.get(url, timeout=10)

        if res.status_code != 200:
            self.stdout.write(self.style.ERROR('  ❌ Failed to fetch constructors'))
            return

        constructors = res.json()['MRData']['ConstructorTable']['Constructors']

        # Team colors mapping
        team_colors = {
            'mclaren':           '#FF8000',
            'red_bull':          '#3671C6',
            'ferrari':           '#E8002D',
            'mercedes':          '#27F4D2',
            'aston_martin':      '#229971',
            'alpine':            '#FF87BC',
            'haas':              '#B6BABD',
            'williams':          '#64C4FF',
            'rb':                '#6692FF',
            'sauber':            '#52E252',
            'alphatauri':        '#6692FF',
            'alfa':              '#C92D4B',
            'renault':           '#FFF500',
            'racing_point':      '#F596C8',
        }

        for c in constructors:
            cid   = c['constructorId']
            color = team_colors.get(cid, '#e10600')

            team, created = Team.objects.update_or_create(
                name=c['name'],
                defaults={
                    'short_name': c['name'][:3].upper(),
                    'base':       c.get('nationality', '') + ' based',
                    'team_color': color,
                    'description': f"Formula 1 Constructor competing in the {season} season.",
                }
            )

            status = '✅ Created' if created else '🔄 Updated'
            self.stdout.write(f'  {status}: {team.name}')

        self.stdout.write('')
        self.stdout.write('👤 Fetching drivers...')

        url = f'https://api.jolpi.ca/ergast/f1/{season}/drivers/'
        res = requests.get(url, timeout=10)

        if res.status_code != 200:
            self.stdout.write(self.style.ERROR('  ❌ Failed to fetch drivers'))
            return

        drivers = res.json()['MRData']['DriverTable']['Drivers']

        # Get driver-team mapping for the season
        standing_url = f'https://api.jolpi.ca/ergast/f1/{season}/driverStandings/'
        standing_res = requests.get(standing_url, timeout=10)
        driver_team_map = {}

        if standing_res.status_code == 200:
            standings = standing_res.json()['MRData']['StandingsTable']['StandingsLists']
            if standings:
                for entry in standings[0]['DriverStandings']:
                    did  = entry['Driver']['driverId']
                    cname = entry['Constructors'][0]['name'] if entry['Constructors'] else None
                    driver_team_map[did] = cname

        for d in drivers:
            did  = d['driverId']
            team = None

            if did in driver_team_map:
                try:
                    team = Team.objects.get(name=driver_team_map[did])
                except Team.DoesNotExist:
                    pass

            try:
                dob = d.get('dateOfBirth')
            except Exception:
                dob = None

            driver, created = Driver.objects.update_or_create(
                abbreviation=d.get('code', did[:3].upper()),
                defaults={
                    'first_name':     d['givenName'],
                    'last_name':      d['familyName'],
                    'driver_number':  int(d.get('permanentNumber', 0) or 0),
                    'nationality':    d.get('nationality', ''),
                    'date_of_birth':  dob,
                    'team':           team,
                    'bio':            f"{d['givenName']} {d['familyName']} is a Formula 1 driver competing in the {season} season.",
                    'is_active':      True,
                }
            )

            status = '✅ Created' if created else '🔄 Updated'
            self.stdout.write(f'  {status}: {driver.first_name} {driver.last_name} ({driver.abbreviation})')

    # ─────────────────────────────────────────
    # CIRCUITS & RACES
    # ─────────────────────────────────────────
    def seed_circuits_and_races(self, season):
        self.stdout.write('')
        self.stdout.write('🏁 Fetching race schedule...')

        url = f'https://api.jolpi.ca/ergast/f1/{season}/'
        res = requests.get(url, timeout=10)

        if res.status_code != 200:
            self.stdout.write(self.style.ERROR('  ❌ Failed to fetch schedule'))
            return

        races_data = res.json()['MRData']['RaceTable']['Races']

        for r in races_data:
            c = r['Circuit']

            # Create/update circuit
            circuit, _ = Circuit.objects.update_or_create(
                name=c['circuitName'],
                defaults={
                    'country': r['Circuit']['Location']['country'],
                    'city':    r['Circuit']['Location']['locality'],
                }
            )

            # Parse session dates
            def get_date(r, key):
                session = r.get(key, {})
                return session.get('date') if session else None

            race_date = r.get('date')

            # Check if race is in the past
            from django.utils import timezone
            from datetime import datetime
            is_completed = False
            if race_date:
                try:
                    rd = datetime.strptime(race_date, '%Y-%m-%d').date()
                    is_completed = rd < timezone.now().date()
                except Exception:
                    pass

            race, created = Race.objects.update_or_create(
                season=season,
                round_number=int(r['round']),
                defaults={
                    'name':            r['raceName'],
                    'circuit':         circuit,
                    'race_date':       race_date,
                    'qualifying_date': get_date(r, 'Qualifying'),
                    'practice1_date':  get_date(r, 'FirstPractice'),
                    'practice2_date':  get_date(r, 'SecondPractice'),
                    'practice3_date':  get_date(r, 'ThirdPractice'),
                    'sprint_date':     get_date(r, 'Sprint'),
                    'is_completed':    is_completed,
                }
            )

            status = '✅ Created' if created else '🔄 Updated'
            self.stdout.write(
                f'  {status}: Round {r["round"]} — {r["raceName"]} ({race_date})'
            )