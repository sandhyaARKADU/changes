from django.contrib import admin
from django.contrib.auth.models import User
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import UserProfile, Role, LoginHistory, Notification, UserActivity

class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False
    verbose_name_plural = 'Profile'

class UserAdmin(BaseUserAdmin):
    inlines = (UserProfileInline,)
    list_display = ('username', 'email', 'first_name', 'last_name', 'get_role', 'is_active', 'date_joined')
    list_filter = ('is_active', 'is_staff', 'profile__role')
    
    def get_role(self, obj):
        try:
            return obj.profile.role.name if obj.profile.role else 'buyer'
        except:
            return 'buyer'
    get_role.short_description = 'Role'

admin.site.unregister(User)
admin.site.register(User, UserAdmin)

@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ('name', 'description', 'is_active', 'created_at')
    list_filter = ('is_active', 'name')
    search_fields = ('name', 'description')

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'phone', 'is_verified', 'is_approved', 'created_at')
    list_filter = ('role', 'is_verified', 'is_approved', 'gender')
    search_fields = ('user__username', 'user__email', 'phone', 'business_name')
    raw_id_fields = ('user', 'role')

@admin.register(LoginHistory)
class LoginHistoryAdmin(admin.ModelAdmin):
    list_display = ('user', 'ip_address', 'device_type', 'browser', 'is_successful', 'created_at')
    list_filter = ('is_successful', 'device_type', 'browser')
    search_fields = ('user__username', 'ip_address')
    readonly_fields = ('created_at',)

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'notification_type', 'priority', 'is_read', 'created_at')
    list_filter = ('notification_type', 'priority', 'is_read', 'is_sent')
    search_fields = ('title', 'user__username', 'message')
    readonly_fields = ('created_at', 'read_at', 'sent_at')

@admin.register(UserActivity)
class UserActivityAdmin(admin.ModelAdmin):
    list_display = ('user', 'action', 'object_type', 'created_at')
    list_filter = ('action', 'object_type')
    search_fields = ('user__username', 'description')
    readonly_fields = ('created_at',)