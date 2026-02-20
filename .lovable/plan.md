
# Plan: Mobile UX Overhaul + Subscription Management Screen

## Summary of Changes

Four distinct improvements across the Studio page and a new Subscription screen:

1. **Default landing page for logged-in users** — Studio starts on the `create` tab
2. **Mobile welcome banner** — "Welcome to your Studio" with correct cliply.pro logo on small screens
3. **User burger menu** — Replace the scattered header controls (email, sign out) with a single hamburger/avatar menu containing all account actions
4. **Subscription management screen** — A dedicated `/subscription` route where users can view plan details, next billing date, and cancel their subscription

---

## What the current state looks like

The Studio header currently shows:
- Left: clickable logo (blue square with Sparkles icon — wrong, should match landing page logo)
- Right: CreditsDisplay pill + email text (hidden on mobile) + Sign Out button

On mobile: email is hidden, Sign Out button is visible but the layout is cramped. There is no "Welcome to your Studio" message.

The logo in Studio is `<Sparkles>` inside a blue square, whereas the landing page Navbar uses a `<Play>` icon inside a gradient square.

---

## Technical Details

### 1. Default tab is already `create`
`useState<Tab>('create')` is already the default — no change needed for this. The route `/studio` already lands on the Create tab. This point is already correct.

### 2. Mobile welcome banner

Add a mobile-only top banner below the tab bar (visible only on `sm:hidden` screens):

```
Welcome to your Studio  ← text, visible only on mobile, shown when activeTab === 'create'
```

This is a simple `<div className="sm:hidden px-4 py-3 ...">` section.

### 3. Logo fix in Studio header

Current (wrong):
```tsx
<div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent ...">
  <Sparkles className="w-4 h-4 text-primary-foreground" />
</div>
```

Fix — match the landing page Navbar logo:
```tsx
<div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent to-secondary">
  <Play className="h-4 w-4 fill-primary-foreground text-primary-foreground" />
</div>
```

Same fix applies to `UsageHistory.tsx` which still shows the old "Reely.ai" branding.

### 4. Burger menu replacing scattered header actions

**Replace** the current right-side header content (CreditsDisplay + email + Sign Out button) with:
- `CreditsDisplay` pill (stays visible always)
- A new `UserMenu` component — a `<DropdownMenu>` triggered by a hamburger/avatar button

The `UserMenu` dropdown will contain:
```
[User avatar initials or icon]
user@email.com          ← display only
─────────────────────
⚡ Credits              ← navigates to /usage
🎬 Studio              ← navigates to /studio  
💳 Subscription        ← navigates to /subscription (new page)
⚙️ Account Settings    ← opens inline edit dialog for name/email/password
─────────────────────
🚪 Sign Out
```

This replaces the separate Sign Out button and scattered email display. The burger icon (`Menu` from lucide) is shown on mobile, and a user avatar circle on desktop — both trigger the same dropdown.

**Account Settings dialog** (inline in UserMenu):
- Display Name field (reads from `profiles.display_name`)
- Email field (read-only, shows current email — changing email requires re-auth so we note this)
- Change Password section (calls `supabase.auth.updateUser({ password })`)
- Save button

### 5. Subscription management page (`/subscription`)

A new page at `src/pages/Subscription.tsx` and route `/subscription`.

Layout:
```
┌─────────────────────────────────────────────┐
│  cliply.pro header + UserMenu               │
├─────────────────────────────────────────────┤
│  My Subscription                            │
│                                             │
│  [Active Plan Card]                         │
│  • Plan name: Pro                           │
│  • Price: $19.99/month                      │
│  • Credits: 300/month                       │
│  • Current period ends: March 15, 2026      │
│  • Next billing date: March 15, 2026        │
│                                             │
│  [Cancel Subscription] button               │
│  (with confirmation dialog)                 │
│                                             │
│  [No subscription card if not subscribed]   │
│  → Shows upgrade options (SubscriptionPlans)│
└─────────────────────────────────────────────┘
```

**Cancel flow** — best market practice:
- Clicking "Cancel Subscription" opens a confirmation `AlertDialog`
- Dialog warns: "Your plan stays active until [end date]. No further charges will occur."
- Confirm calls `customer-portal` edge function (which opens Stripe portal for cancellation)
- **Alternative**: Add a dedicated `cancel-subscription` edge function that calls `stripe.subscriptions.cancel(subscriptionId)` for immediate in-app cancellation without redirecting to Stripe portal

The plan data comes from the existing `check-subscription` edge function which already returns `tier`, `credits_per_month`, `subscription_end`. We need to extend it to also return `price` (amount) and `next_billing_date` (same as `subscription_end` for monthly subscriptions).

**Data mapping** — enrich `check-subscription` response to include price amount:
```typescript
// In check-subscription/index.ts
const SUBSCRIPTION_TIERS = {
  "prod_ThymDHX5z2CRRE": { name: "basic",     credits: 100, price: 9.99  },
  "prod_Thym7OyapP4aB5": { name: "pro",        credits: 300, price: 19.99 },
  "prod_ThynwR2QdWQRJe": { name: "unlimited",  credits: 800, price: 39.99 },
};
```

### Route registration

Add to `src/App.tsx`:
```tsx
import Subscription from "./pages/Subscription";
// ...
<Route path="/subscription" element={<Subscription />} />
```

---

## Files to create or modify

| File | Action |
|---|---|
| `src/pages/Studio.tsx` | Fix logo, add mobile welcome banner, add `UserMenu` replacing old header controls |
| `src/pages/UsageHistory.tsx` | Fix old "Reely.ai" branding, add `UserMenu` |
| `src/pages/Subscription.tsx` | Create new subscription management page |
| `src/components/studio/UserMenu.tsx` | Create new reusable burger/avatar dropdown component |
| `src/App.tsx` | Add `/subscription` route |
| `supabase/functions/check-subscription/index.ts` | Add `price` field to response |

---

## Market standards applied

- **Single account access point**: Industry standard (Notion, Linear, Vercel) is one avatar/burger button → dropdown with all account actions. No scattered controls.
- **Subscription cancellation**: Stripe best practice — show "cancels at end of period" warning, never immediate termination without warning. Keep access until paid period ends.
- **Mobile welcome**: Greeting message with studio context helps orient mobile users who don't have the tab labels as visual landmarks.
- **In-app password change**: Standard for SaaS — no need to redirect away for password updates.
