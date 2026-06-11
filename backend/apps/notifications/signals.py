from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver


# ─────────────────────────────────────────────────────────────────────────────
# ORDER SIGNALS
# ─────────────────────────────────────────────────────────────────────────────

@receiver(post_save, sender='orders.Order')
def on_order_created(sender, instance, created, **kwargs):
    """Admin: new order. Customer: order confirmation."""
    from .utils import notify_admins, notify_user
    if created:
        # Admin alert
        notify_admins(
            title=f"New Order #{instance.id}",
            message=f"{instance.full_name} placed an order worth ₹{instance.total}.",
            notif_type='order',
        )
        # Customer confirmation
        notify_user(
            instance.user,
            title="Order Placed Successfully! 🎉",
            message=f"Your order #{instance.id} worth ₹{instance.total} has been received. We'll start processing it shortly.",
            notif_type='order',
        )


@receiver(pre_save, sender='orders.Order')
def on_order_status_changed(sender, instance, **kwargs):
    """Customer: notify when admin changes order status."""
    if not instance.pk:
        return  # new order handled by post_save
    try:
        old = sender.objects.get(pk=instance.pk)
    except sender.DoesNotExist:
        return
    if old.status == instance.status:
        return

    from .utils import notify_user

    STATUS_MESSAGES = {
        'accepted':  ("Order Accepted ✅", f"Your order #{instance.id} has been accepted and is being prepared."),
        'packed':    ("Order Packed 📦", f"Your order #{instance.id} has been packed and is ready for dispatch."),
        'shipped':   ("Order Shipped 🚚", f"Your order #{instance.id} is on its way! Expected delivery in 3–5 business days."),
        'delivered': ("Order Delivered ✅", f"Your order #{instance.id} has been delivered. Enjoy your Vrindā piece!"),
        'cancelled': ("Order Cancelled", f"Your order #{instance.id} has been cancelled. If you have questions, contact support."),
        'returned':  ("Return Processed", f"The return for order #{instance.id} has been processed."),
    }

    if instance.status in STATUS_MESSAGES:
        title, message = STATUS_MESSAGES[instance.status]
        notify_user(instance.user, title=title, message=message, notif_type='order')


# ─────────────────────────────────────────────────────────────────────────────
# RETURN SIGNALS
# ─────────────────────────────────────────────────────────────────────────────

@receiver(post_save, sender='orders.Return')
def on_return_saved(sender, instance, created, **kwargs):
    """Admin: new return. Customer: confirmation on create, status updates on change."""
    from .utils import notify_admins, notify_user
    if created:
        notify_admins(
            title=f"Return Request: Order #{instance.order_id}",
            message=f"{instance.user.username} requested a return — Reason: {instance.get_reason_display()}.",
            notif_type='order',
        )
        notify_user(
            instance.user,
            title="Return Request Received",
            message=f"Your return request for Order #{instance.order_id} has been submitted. We'll review it within 2–3 business days.",
            notif_type='order',
        )
    else:
        STATUS_MESSAGES = {
            'approved':  ("Return Approved ✅", f"Your return for Order #{instance.order_id} has been approved. Refund will be processed soon."),
            'rejected':  ("Return Not Approved", f"Your return request for Order #{instance.order_id} was not approved. {('Reason: ' + instance.admin_note) if instance.admin_note else ''}".strip()),
            'refunded':  ("Refund Processed 💰", f"Your refund of ₹{instance.refund_amount or ''} for Order #{instance.order_id} has been processed."),
        }
        if instance.status in STATUS_MESSAGES:
            title, message = STATUS_MESSAGES[instance.status]
            notify_user(instance.user, title=title, message=message, notif_type='order')


# ─────────────────────────────────────────────────────────────────────────────
# REVIEW SIGNALS
# ─────────────────────────────────────────────────────────────────────────────

@receiver(post_save, sender='reviews.Review')
def on_review_saved(sender, instance, created, **kwargs):
    """Admin: new review. Customer: review approved/rejected."""
    from .utils import notify_admins, notify_user
    if created:
        notify_admins(
            title=f"New Review on {instance.product.name}",
            message=f"{instance.user.username} left a {instance.rating}★ review — pending moderation.",
            notif_type='review',
        )
        notify_user(
            instance.user,
            title="Review Submitted",
            message=f"Your review for '{instance.product.name}' has been submitted and is pending approval.",
            notif_type='review',
        )
    else:
        if instance.status == 'approved':
            notify_user(
                instance.user,
                title="Review Published ✅",
                message=f"Your review for '{instance.product.name}' has been approved and is now live.",
                notif_type='review',
            )
        elif instance.status == 'rejected':
            notify_user(
                instance.user,
                title="Review Not Published",
                message=f"Your review for '{instance.product.name}' was not approved by our moderation team.",
                notif_type='review',
            )


# ─────────────────────────────────────────────────────────────────────────────
# STOCK SIGNALS (Admin only)
# ─────────────────────────────────────────────────────────────────────────────

@receiver(post_save, sender='products.Product')
def on_product_stock_low(sender, instance, **kwargs):
    if 0 <= instance.stock <= 5:
        from .utils import notify_admins
        notify_admins(
            title=f"Low Stock: {instance.name}",
            message=f"Only {instance.stock} unit(s) remaining for '{instance.name}'. Restock needed.",
            notif_type='stock',
        )
