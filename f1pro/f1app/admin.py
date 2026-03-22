from django.contrib import admin
from .models import Team, Driver, Circuit, Race, RaceResult, NewsArticle


@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ['name', 'short_name', 'base', 'founded']
    search_fields = ['name']


@admin.register(Driver)
class DriverAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'driver_number', 'abbreviation', 'nationality', 'team']
    search_fields = ['first_name', 'last_name']
    list_filter = ['team', 'is_active']


@admin.register(Circuit)
class CircuitAdmin(admin.ModelAdmin):
    list_display = ['name', 'country', 'city']


@admin.register(Race)
class RaceAdmin(admin.ModelAdmin):
    list_display = ['season', 'round_number', 'name', 'race_date', 'is_completed']
    list_filter = ['season', 'is_completed']


@admin.register(RaceResult)
class RaceResultAdmin(admin.ModelAdmin):
    list_display = ['race', 'driver', 'team', 'position', 'points']
    list_filter = ['race']


@admin.register(NewsArticle)
class NewsArticleAdmin(admin.ModelAdmin):
    list_display = ['title', 'category', 'author', 'published_at', 'is_published']
    list_filter = ['category', 'is_published']
    search_fields = ['title']
    prepopulated_fields = {'slug': ('title',)}  # auto-fills slug from title