from django.shortcuts import get_object_or_404, render
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from .models import Item
from .serializers import ItemSerializer, SignupSerializer


def landing(request):
    return render(request, "shop/landing.html")


@api_view(["GET", "HEAD", "POST"])
@permission_classes([IsAuthenticatedOrReadOnly])
def item_list(request):
    if request.method == "POST":
        serializer = ItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(seller=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    items = Item.objects.order_by("-date_added", "-id")
    serializer = ItemSerializer(items, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def search_items(request):
    query = request.query_params.get("q", "")

    # A03 flaw: query text is joined directly into the SQL statement
    items = Item.objects.raw(
        f"SELECT * FROM shop_item WHERE title LIKE '%{query}%' ORDER BY date_added DESC"
    )

    # Fix: use the ORM so the user's search text is treated as data
    # items = Item.objects.filter(title__icontains=query).order_by("-date_added")

    serializer = ItemSerializer(items, many=True)
    return Response(serializer.data)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def change_item_price(request, item_id):
    item = get_object_or_404(Item, pk=item_id)

    # A01 flaw: any signed-in user can change any listing's price
    # Fix: uncomment this ownership check for the after screenshot
    # if item.seller_id != request.user.id:
    #     return Response(
    #         {"detail": "You can only edit your own listings."},
    #         status=status.HTTP_403_FORBIDDEN,
    #     )

    serializer = ItemSerializer(item, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([AllowAny])
def signup(request):
    serializer = SignupSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user(request):
    return Response({"username": request.user.username})
