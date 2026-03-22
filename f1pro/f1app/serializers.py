from rest_framework import serializers
from .models import Team, Driver, Circuit, Race, RaceResult, NewsArticle


class TeamSerializer(serializers.ModelSerializer):
    driver_count = serializers.SerializerMethodField()

    class Meta:
        model = Team
        fields = [
            'id', 'name', 'short_name', 'base', 'team_color',
            'logo', 'car_image', 'description', 'founded', 'driver_count'
        ]

    def get_driver_count(self, obj):
        return obj.drivers.filter(is_active=True).count()


class DriverListSerializer(serializers.ModelSerializer):
    """Used for listing all drivers (less data, faster)"""
    team_name = serializers.CharField(source='team.name', read_only=True)
    team_color = serializers.CharField(source='team.team_color', read_only=True)

    class Meta:
        model = Driver
        fields = [
            'id', 'first_name', 'last_name', 'driver_number',
            'abbreviation', 'nationality', 'team_name', 'team_color', 'image'
        ]


class DriverDetailSerializer(serializers.ModelSerializer):
    """Used for single driver page (full data)"""
    team = TeamSerializer(read_only=True)

    class Meta:
        model = Driver
        fields = [
            'id', 'first_name', 'last_name', 'driver_number',
            'abbreviation', 'nationality', 'date_of_birth',
            'team', 'image', 'bio', 'is_active'
        ]


class CircuitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Circuit
        fields = [
            'id', 'name', 'country', 'city',
            'lap_record', 'lap_record_holder',
            'number_of_laps', 'circuit_length', 'image'
        ]


class RaceListSerializer(serializers.ModelSerializer):
    """Used for schedule page"""
    circuit_name = serializers.CharField(source='circuit.name', read_only=True)
    circuit_country = serializers.CharField(source='circuit.country', read_only=True)
    circuit_city = serializers.CharField(source='circuit.city', read_only=True)
    circuit_id      = serializers.IntegerField(source='circuit.id', read_only=True) 

    class Meta:
        model = Race
        fields = [
            'id', 'season', 'round_number', 'name',
            'circuit_id',
            'circuit_name', 'circuit_country', 'circuit_city',
            'practice1_date', 'practice2_date', 'practice3_date',
            'qualifying_date', 'sprint_date', 'race_date', 'is_completed'
        ]


class RaceDetailSerializer(serializers.ModelSerializer):
    """Used for single race page (includes circuit details)"""
    circuit = CircuitSerializer(read_only=True)

    class Meta:
        model = Race
        fields = [
            'id', 'season', 'round_number', 'name', 'circuit',
            'practice1_date', 'practice2_date', 'practice3_date',
            'qualifying_date', 'sprint_date', 'race_date', 'is_completed'
        ]


class RaceResultSerializer(serializers.ModelSerializer):
    driver_name = serializers.SerializerMethodField()
    driver_abbreviation = serializers.CharField(source='driver.abbreviation', read_only=True)
    driver_image = serializers.ImageField(source='driver.image', read_only=True)
    driver_nationality = serializers.CharField(source='driver.nationality', read_only=True)
    team_name = serializers.CharField(source='team.name', read_only=True)
    team_color = serializers.CharField(source='team.team_color', read_only=True)

    class Meta:
        model = RaceResult
        fields = [
            'id', 'position', 'grid_position', 'driver_name',
            'driver_abbreviation', 'driver_image', 'driver_nationality',
            'team_name', 'team_color', 'points', 'fastest_lap',
            'dnf', 'dnf_reason', 'laps_completed', 'race_time'
        ]

    def get_driver_name(self, obj):
        return f"{obj.driver.first_name} {obj.driver.last_name}"


class NewsArticleListSerializer(serializers.ModelSerializer):
    """Used for news listing page (no full content)"""
    related_driver_name = serializers.SerializerMethodField()
    related_team_name = serializers.CharField(source='related_team.name', read_only=True)

    class Meta:
        model = NewsArticle
        fields = [
            'id', 'title', 'slug', 'excerpt', 'image',
            'category', 'author', 'published_at',
            'related_driver_name', 'related_team_name'
        ]

    def get_related_driver_name(self, obj):
        if obj.related_driver:
            return f"{obj.related_driver.first_name} {obj.related_driver.last_name}"
        return None


class NewsArticleDetailSerializer(serializers.ModelSerializer):
    """Used for single article page (includes full content)"""
    related_driver = DriverListSerializer(read_only=True)
    related_team = TeamSerializer(read_only=True)

    class Meta:
        model = NewsArticle
        fields = [
            'id', 'title', 'slug', 'excerpt', 'content', 'image',
            'category', 'author', 'published_at', 'updated_at',
            'related_driver', 'related_team'
        ]


class DriverStandingSerializer(serializers.Serializer):
    """For the championship standings table"""
    position = serializers.IntegerField()
    driver_id = serializers.IntegerField()
    driver_name = serializers.CharField()
    driver_abbreviation = serializers.CharField()
    driver_image = serializers.CharField()
    nationality = serializers.CharField()
    team_name = serializers.CharField()
    team_color = serializers.CharField()
    points = serializers.FloatField()
    wins = serializers.IntegerField()


class TeamStandingSerializer(serializers.Serializer):
    """For the constructors standings table"""
    position = serializers.IntegerField()
    team_id = serializers.IntegerField()
    team_name = serializers.CharField()
    team_color = serializers.CharField()
    logo = serializers.CharField()
    points = serializers.FloatField()
    wins = serializers.IntegerField()