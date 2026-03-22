from django.db import models


class Team(models.Model):
    name = models.CharField(max_length=100)
    short_name = models.CharField(max_length=20, default='')
    base = models.CharField(max_length=100)                    
    team_color = models.CharField(max_length=7, default='#ffffff')  
    logo = models.ImageField(upload_to='teams/logos/', blank=True, null=True)
    car_image = models.ImageField(upload_to='teams/cars/', blank=True, null=True)
    description = models.TextField(blank=True)
    founded = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return self.name


class Driver(models.Model):
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50)
    driver_number = models.IntegerField()
    abbreviation = models.CharField(max_length=3)              
    nationality = models.CharField(max_length=50)
    date_of_birth = models.DateField(null=True, blank=True)
    team = models.ForeignKey(Team, on_delete=models.SET_NULL, null=True, related_name='drivers')
    image = models.ImageField(upload_to='drivers/', blank=True, null=True)
    bio = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"


class Circuit(models.Model):
    name = models.CharField(max_length=100)                    
    country = models.CharField(max_length=50)
    city = models.CharField(max_length=50)
    lap_record = models.CharField(max_length=20, blank=True)   
    lap_record_holder = models.CharField(max_length=100, blank=True)
    number_of_laps = models.IntegerField(null=True, blank=True)
    circuit_length = models.DecimalField(max_digits=5, decimal_places=3, null=True, blank=True)
    image = models.ImageField(upload_to='circuits/', blank=True, null=True)

    def __str__(self):
        return self.name


class Race(models.Model):
    season = models.IntegerField()
    round_number = models.IntegerField()
    name = models.CharField(max_length=100)                    
    circuit = models.ForeignKey(Circuit, on_delete=models.SET_NULL, null=True)
    practice1_date = models.DateField(null=True, blank=True)
    practice2_date = models.DateField(null=True, blank=True)
    practice3_date = models.DateField(null=True, blank=True)
    qualifying_date = models.DateField(null=True, blank=True)
    sprint_date = models.DateField(null=True, blank=True)
    race_date = models.DateField()
    is_completed = models.BooleanField(default=False)

    class Meta:
        ordering = ['season', 'round_number']

    def __str__(self):
        return f"{self.season} {self.name}"


class RaceResult(models.Model):
    race = models.ForeignKey(Race, on_delete=models.CASCADE, related_name='results')
    driver = models.ForeignKey(Driver, on_delete=models.CASCADE)
    team = models.ForeignKey(Team, on_delete=models.CASCADE)
    position = models.IntegerField(null=True, blank=True)     
    grid_position = models.IntegerField(null=True, blank=True)
    points = models.FloatField(default=0)
    fastest_lap = models.BooleanField(default=False)
    dnf = models.BooleanField(default=False)
    dnf_reason = models.CharField(max_length=100, blank=True)
    laps_completed = models.IntegerField(null=True, blank=True)
    race_time = models.CharField(max_length=20, blank=True)    

    class Meta:
        ordering = ['position']

    def __str__(self):
        return f"{self.race} - {self.driver} - P{self.position}"


class NewsArticle(models.Model):
    CATEGORY_CHOICES = [
        ('race_report', 'Race Report'),
        ('analysis', 'Analysis'),
        ('feature', 'Feature'),
        ('news', 'News'),
        ('video', 'Video'),
    ]

    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    excerpt = models.CharField(max_length=300, blank=True)     
    content = models.TextField()
    image = models.ImageField(upload_to='news/', blank=True, null=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='news')
    author = models.CharField(max_length=100, default='F1 Editorial Team')
    published_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_published = models.BooleanField(default=True)
    related_driver = models.ForeignKey(Driver, on_delete=models.SET_NULL, null=True, blank=True)
    related_team = models.ForeignKey(Team, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        ordering = ['-published_at']

    def __str__(self):
        return self.title