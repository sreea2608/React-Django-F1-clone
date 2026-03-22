from django.urls import path
from . import views

urlpatterns = [
    # Teams
    path('teams/', views.team_list, name='team-list'),
    path('teams/<int:pk>/', views.team_detail, name='team-detail'),

    # Drivers
    path('drivers/', views.driver_list, name='driver-list'),
    path('drivers/<int:pk>/', views.driver_detail, name='driver-detail'),

    # Circuits
    path('circuits/', views.circuit_list, name='circuit-list'),
    path('circuits/<int:pk>/', views.circuit_detail, name='circuit-detail'),

    # Races / Schedule
    path('races/', views.race_list, name='race-list'),
    path('races/<int:pk>/', views.race_detail, name='race-detail'),

    # Results
    path('results/<int:race_id>/', views.race_results, name='race-results'),

    # Standings
    path('standings/drivers/', views.driver_standings, name='driver-standings'),
    path('standings/teams/', views.team_standings, name='team-standings'),

    # News
    path('news/', views.news_list, name='news-list'),
    path('news/<slug:slug>/', views.news_detail, name='news-detail'),

    # Homepage
    path('homepage/', views.homepage_data, name='homepage-data'),
]