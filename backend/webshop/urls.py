from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView

from shop import views
from shop.serializers import ShopTokenObtainPairSerializer


class ShopTokenObtainPairView(TokenObtainPairView):
    serializer_class = ShopTokenObtainPairSerializer


urlpatterns = [
    path("", views.landing, name="landing"),
    path("api/items/search/", views.search_items, name="item-search"),
    path("api/items/", views.item_list, name="item-list"),
    path("api/items/<int:item_id>/price/", views.change_item_price, name="item-price"),
    path("api/signup/", views.signup, name="signup"),
    path("api/auth/token/", ShopTokenObtainPairView.as_view(), name="token-obtain-pair"),
    path("api/users/me/", views.current_user, name="current-user"),
]
