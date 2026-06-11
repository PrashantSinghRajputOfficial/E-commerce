from django.db import models


class VisitorSession(models.Model):
    """
    Lightweight visitor tracking for conversion rate analytics.
    One session per unique visitor per day (deduped by session_id cookie).
    """
    session_id = models.CharField(max_length=64, unique=True, db_index=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    visited_at = models.DateTimeField(auto_now_add=True)
    is_converted = models.BooleanField(default=False)
    converted_order = models.ForeignKey(
        'orders.Order',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='visitor_session',
    )

    class Meta:
        ordering = ['-visited_at']
        verbose_name = 'Visitor Session'
        verbose_name_plural = 'Visitor Sessions'

    def __str__(self):
        status = 'converted' if self.is_converted else 'browsing'
        return f"Session {self.session_id[:12]}… [{status}]"
