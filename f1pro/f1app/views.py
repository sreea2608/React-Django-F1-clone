from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Sum, Count, Q
from .models import Team, Driver, Circuit, Race, RaceResult, NewsArticle
from .serializers import (
    TeamSerializer,
    DriverListSerializer, DriverDetailSerializer,
    CircuitSerializer,
    RaceListSerializer, RaceDetailSerializer,
    RaceResultSerializer,
    NewsArticleListSerializer, NewsArticleDetailSerializer,
    DriverStandingSerializer, TeamStandingSerializer
)


# ─────────────────────────────────────────
# TEAMS
# ─────────────────────────────────────────

@api_view(['GET'])
def team_list(request):
    """GET /api/teams/ — returns all teams"""
    teams = Team.objects.all()
    serializer = TeamSerializer(teams, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
def team_detail(request, pk):
    """GET /api/teams/<id>/ — returns one team with its drivers"""
    try:
        team = Team.objects.get(pk=pk)
    except Team.DoesNotExist:
        return Response({'error': 'Team not found'}, status=status.HTTP_404_NOT_FOUND)

    team_data = TeamSerializer(team, context={'request': request}).data
    drivers = Driver.objects.filter(team=team, is_active=True)
    team_data['drivers'] = DriverListSerializer(drivers, many=True, context={'request': request}).data
    return Response(team_data)


# ─────────────────────────────────────────
# DRIVERS
# ─────────────────────────────────────────

@api_view(['GET'])
def driver_list(request):
    """GET /api/drivers/ — returns all active drivers"""
    drivers = Driver.objects.filter(is_active=True).select_related('team')
    serializer = DriverListSerializer(drivers, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
def driver_detail(request, pk):
    """GET /api/drivers/<id>/ — returns full driver info"""
    try:
        driver = Driver.objects.get(pk=pk)
    except Driver.DoesNotExist:
        return Response({'error': 'Driver not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = DriverDetailSerializer(driver, context={'request': request})
    return Response(serializer.data)


# ─────────────────────────────────────────
# CIRCUITS
# ─────────────────────────────────────────

@api_view(['GET'])
def circuit_list(request):
    """GET /api/circuits/ — returns all circuits"""
    circuits = Circuit.objects.all()
    serializer = CircuitSerializer(circuits, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
def circuit_detail(request, pk):
    """GET /api/circuits/<id>/"""
    try:
        circuit = Circuit.objects.get(pk=pk)
    except Circuit.DoesNotExist:
        return Response({'error': 'Circuit not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = CircuitSerializer(circuit, context={'request': request})
    return Response(serializer.data)


# ─────────────────────────────────────────
# RACES / SCHEDULE
# ─────────────────────────────────────────

@api_view(['GET'])
def race_list(request):
    """
    GET /api/races/          → all races
    GET /api/races/?season=2026 → filter by season
    """
    season = request.query_params.get('season', None)
    races = Race.objects.select_related('circuit')

    if season:
        races = races.filter(season=season)

    serializer = RaceListSerializer(races, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
def race_detail(request, pk):
    """GET /api/races/<id>/ — single race with circuit + results"""
    try:
        race = Race.objects.get(pk=pk)
    except Race.DoesNotExist:
        return Response({'error': 'Race not found'}, status=status.HTTP_404_NOT_FOUND)

    race_data = RaceDetailSerializer(race, context={'request': request}).data

    # Also attach results if race is completed
    if race.is_completed:
        results = RaceResult.objects.filter(race=race).select_related('driver', 'team')
        race_data['results'] = RaceResultSerializer(results, many=True, context={'request': request}).data

    return Response(race_data)


# ─────────────────────────────────────────
# RESULTS
# ─────────────────────────────────────────

@api_view(['GET'])
def race_results(request, race_id):
    """GET /api/results/<race_id>/ — results for a specific race"""
    try:
        race = Race.objects.get(pk=race_id)
    except Race.DoesNotExist:
        return Response({'error': 'Race not found'}, status=status.HTTP_404_NOT_FOUND)

    results = RaceResult.objects.filter(race=race).select_related('driver', 'team')
    serializer = RaceResultSerializer(results, many=True, context={'request': request})
    return Response({
        'race_name': race.name,
        'race_date': race.race_date,
        'season': race.season,
        'round': race.round_number,
        'results': serializer.data
    })


# ─────────────────────────────────────────
# STANDINGS
# ─────────────────────────────────────────

@api_view(['GET'])
def driver_standings(request):
    """
    GET /api/standings/drivers/          → current season
    GET /api/standings/drivers/?season=2025 → specific season
    """
    season = request.query_params.get('season', 2026)

    # Get all results for the season, grouped by driver
    results = (
        RaceResult.objects
        .filter(race__season=season)
        .values('driver__id', 'driver__first_name', 'driver__last_name',
                'driver__abbreviation', 'driver__image', 'driver__nationality',
                'driver__team__name', 'driver__team__team_color')
        .annotate(
            total_points=Sum('points'),
            wins=Count('id', filter=Q(position=1))
        )
        .order_by('-total_points')
    )

    standings = []
    for i, r in enumerate(results, start=1):
        standings.append({
            'position': i,
            'driver_id': r['driver__id'],
            'driver_name': f"{r['driver__first_name']} {r['driver__last_name']}",
            'driver_abbreviation': r['driver__abbreviation'],
            'driver_image': r['driver__image'],
            'nationality': r['driver__nationality'],
            'team_name': r['driver__team__name'],
            'team_color': r['driver__team__team_color'],
            'points': r['total_points'] or 0,
            'wins': r['wins'],
        })

    serializer = DriverStandingSerializer(standings, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def team_standings(request):
    """
    GET /api/standings/teams/          → current season
    GET /api/standings/teams/?season=2025 → specific season
    """
    season = request.query_params.get('season', 2026)

    results = (
        RaceResult.objects
        .filter(race__season=season)
        .values('team__id', 'team__name', 'team__team_color', 'team__logo')
        .annotate(
            total_points=Sum('points'),
            wins=Count('id', filter=Q(position=1))
        )
        .order_by('-total_points')
    )

    standings = []
    for i, r in enumerate(results, start=1):
        standings.append({
            'position': i,
            'team_id': r['team__id'],
            'team_name': r['team__name'],
            'team_color': r['team__team_color'],
            'logo': r['team__logo'] or '',
            'points': r['total_points'] or 0,
            'wins': r['wins'],
        })

    serializer = TeamStandingSerializer(standings, many=True)
    return Response(serializer.data)


# ─────────────────────────────────────────
# NEWS
# ─────────────────────────────────────────

@api_view(['GET'])
def news_list(request):
    """
    GET /api/news/              → all published articles
    GET /api/news/?category=analysis → filter by category
    GET /api/news/?limit=5      → limit results (for homepage)
    """
    articles = NewsArticle.objects.filter(is_published=True)

    category = request.query_params.get('category', None)
    if category:
        articles = articles.filter(category=category)

    limit = request.query_params.get('limit', None)
    if limit:
        articles = articles[:int(limit)]

    serializer = NewsArticleListSerializer(articles, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
def news_detail(request, slug):
    """GET /api/news/<slug>/ — single article by slug"""
    try:
        article = NewsArticle.objects.get(slug=slug, is_published=True)
    except NewsArticle.DoesNotExist:
        return Response({'error': 'Article not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = NewsArticleDetailSerializer(article, context={'request': request})
    return Response(serializer.data)


# ─────────────────────────────────────────
# HOMEPAGE DATA (single endpoint for everything home needs)
# ─────────────────────────────────────────

@api_view(['GET'])
def homepage_data(request):
    """
    GET /api/homepage/
    Returns everything the homepage needs in one request
    """
    # Latest 6 news articles
    latest_news = NewsArticle.objects.filter(is_published=True)[:6]

    # Next upcoming race
    from django.utils import timezone
    today = timezone.now().date()
    next_race = Race.objects.filter(race_date__gte=today).order_by('race_date').first()

    # Top 3 driver standings (for widget)
    top_drivers = (
        RaceResult.objects
        .filter(race__season=2026)
        .values('driver__id', 'driver__first_name', 'driver__last_name',
                'driver__abbreviation', 'driver__image',
                'driver__team__name', 'driver__team__team_color')
        .annotate(total_points=Sum('points'))
        .order_by('-total_points')[:3]
    )

    return Response({
        'latest_news': NewsArticleListSerializer(latest_news, many=True, context={'request': request}).data,
        'next_race': RaceListSerializer(next_race, context={'request': request}).data if next_race else None,
        'top_drivers': list(top_drivers),
    })