
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    image = models.ImageField(
        upload_to="categories/",
        blank=True,
        null=True,
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name


class Brand(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    sku = models.CharField(max_length=100, unique=True, null=True, blank=True)
    description = models.TextField(blank=True)

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products",
    )

    brand = models.ForeignKey(
        Brand,
        on_delete=models.PROTECT,
        related_name="products",
        null=True,
        blank=True,
    )

    price = models.DecimalField(max_digits=10, decimal_places=2)

    is_featured = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


class ProductVariant(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="variants",
    )

    sku = models.CharField(max_length=100, unique=True)
    size = models.CharField(max_length=50, blank=True)
    color = models.CharField(max_length=50, blank=True)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.product.name} - {self.sku}"


class ProductImage(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="images",
    )

    image = models.ImageField(upload_to="products/")
    alt_text = models.CharField(max_length=255, blank=True)
    is_primary = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Image for {self.product.name}"



class Collection(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)

    image = models.ImageField(
        upload_to="collections/",
        blank=True,
        null=True,
    )

    is_active = models.BooleanField(default=True)
    show_on_homepage = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "name"]

    def __str__(self):
        return self.name


class ProductCollection(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="collection_assignments",
    )

    collection = models.ForeignKey(
        Collection,
        on_delete=models.CASCADE,
        related_name="product_assignments",
    )

    sort_order = models.PositiveIntegerField(default=0)
    is_featured = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["sort_order", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["product", "collection"],
                name="unique_product_collection",
            ),
        ]

    def __str__(self):
        return f"{self.product.name} - {self.collection.name}"



def default_header_navigation():
    return [
        {"label": "Home", "href": "/", "is_visible": True, "sort_order": 0},
        {"label": "Shop", "href": "/products", "is_visible": True, "sort_order": 1},
        {"label": "Categories", "href": "/categories", "is_visible": True, "sort_order": 2},
        {"label": "Featured", "href": "/#featured", "is_visible": True, "sort_order": 3},
    ]


def default_footer_explore_links():
    return [
        {"label": "All Products", "href": "/products", "is_visible": True, "sort_order": 0},
        {"label": "Categories", "href": "/categories", "is_visible": True, "sort_order": 1},
        {"label": "Featured Products", "href": "/#featured", "is_visible": True, "sort_order": 2},
    ]


def default_footer_support_links():
    return [
        {"label": "Contact Us", "href": "/contact", "is_visible": True, "sort_order": 0},
        {"label": "About Us", "href": "/about", "is_visible": True, "sort_order": 1},
    ]


class StoreSettings(models.Model):
    store_name = models.CharField(
        max_length=150,
        default="Sports Catalogue",
    )
    tagline = models.CharField(
        max_length=255,
        blank=True,
    )
    description = models.TextField(blank=True)

    logo = models.ImageField(
        upload_to="store/",
        blank=True,
        null=True,
    )

    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30, blank=True)
    whatsapp_number = models.CharField(
        max_length=20,
        blank=True,
    )

    address = models.CharField(
        max_length=255,
        blank=True,
    )
    city = models.CharField(max_length=100, blank=True)
    country = models.CharField(
        max_length=100,
        default="Kenya",
    )

    currency_code = models.CharField(
        max_length=3,
        default="KES",
    )

    instagram_url = models.URLField(blank=True)
    facebook_url = models.URLField(blank=True)
    tiktok_url = models.URLField(blank=True)

    announcement_text = models.CharField(
        max_length=255,
        blank=True,
        default="Discover your next favourite sports essential.",
    )
    announcement_is_active = models.BooleanField(default=True)

    header_navigation = models.JSONField(
        default=default_header_navigation,
        blank=True,
    )
    header_cta_label = models.CharField(
        max_length=60,
        default="Shop Now",
    )
    header_cta_url = models.CharField(
        max_length=255,
        default="/products",
    )
    header_cta_is_active = models.BooleanField(default=True)

    footer_explore_links = models.JSONField(
        default=default_footer_explore_links,
        blank=True,
    )
    footer_support_links = models.JSONField(
        default=default_footer_support_links,
        blank=True,
    )
    footer_tagline = models.CharField(
        max_length=255,
        blank=True,
        default="Built for every game.",
    )
    show_staff_login = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Store settings"
        verbose_name_plural = "Store settings"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return self.store_name
