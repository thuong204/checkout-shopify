import '@shopify/ui-extensions/preact';
import {render} from 'preact';
import {useState} from 'preact/hooks';

export default async () => {
  render(<Extension />, document.body);
};

function walletLabel(option) {
  const handle = (option.handle || '').toLowerCase();
  if (handle.includes('paypal')) return 'PayPal';
  if (handle.includes('google')) return 'Google Pay';
  if (handle.includes('apple')) return 'Apple Pay';
  if (handle.includes('shop')) return 'Shop Pay';
  return 'Digital wallet';
}

function Extension() {
  const [saving, setSaving] = useState(false);

  if (!shopify.instructions.value.metafields.canSetCartMetafields) {
    return (
      <s-banner heading="Offer unavailable" tone="warning">
        {shopify.i18n.translate('metafieldChangesAreNotSupported')}
      </s-banner>
    );
  }

  const freeGiftRequested = shopify.appMetafields.value.find(
    (appMetafield) =>
      appMetafield.target.type === 'cart' &&
      appMetafield.metafield.namespace === '$app' &&
      appMetafield.metafield.key === 'requestedFreeGift',
  );

  const isChecked = freeGiftRequested?.metafield?.value === 'true';
  const totalLabel = shopify.i18n.formatCurrency(
    Number(shopify.cost.totalAmount.value.amount),
  );

  const selectedOptions = shopify.selectedPaymentOptions.value ?? [];
  const selectedWallet = selectedOptions.find(
    (option) => option.type === 'wallet',
  );
  const hasWallet = (shopify.availablePaymentOptions.value ?? []).some(
    (option) => option.type === 'wallet',
  );

  return (
    <s-section heading="Member perk">
      <s-stack gap="base">
        <s-box
          padding="base"
          border="base"
          borderRadius="large"
          background="subdued"
        >
          <s-stack gap="base">
            <s-stack direction="inline" gap="small" alignItems="center">
              <s-icon type="gift-card" size="large" tone="success" />
              <s-stack gap="none">
                <s-heading>Complimentary gift</s-heading>
                <s-text color="subdued" type="small">
                  Unlock a free add-on with this order
                </s-text>
              </s-stack>
              <s-badge tone="auto" icon="discount">
                Free
              </s-badge>
            </s-stack>

            <s-divider />

            <s-stack
              direction="inline"
              gap="base"
              alignItems="center"
              justifyContent="space-between"
            >
              <s-stack gap="none">
                <s-text type="emphasis">
                  {isChecked ? 'Gift reserved for you' : 'Add free gift'}
                </s-text>
                <s-text color="subdued" type="small">
                  No extra charge · Ships with your order
                </s-text>
              </s-stack>
              <s-switch
                accessibilityLabel="Add free gift to order"
                checked={isChecked}
                disabled={saving}
                onChange={onToggle}
              />
            </s-stack>

            {isChecked && (
              <s-box
                padding="small"
                borderRadius="base"
                background="base"
                border="base"
              >
                <s-stack direction="inline" gap="small" alignItems="center">
                  <s-icon type="check-circle-filled" tone="success" />
                  <s-text>
                    You're all set — we'll include the gift at no cost.
                  </s-text>
                </s-stack>
              </s-box>
            )}
          </s-stack>
        </s-box>

        <s-stack direction="inline" gap="small" alignItems="center">
          <s-chip>
            <s-icon type="cash-dollar" slot="graphic" />
            Total {totalLabel}
          </s-chip>

          {selectedWallet ? (
            <s-chip>
              <s-icon type="credit-card" slot="graphic" />
              {walletLabel(selectedWallet)}
            </s-chip>
          ) : hasWallet ? (
            <s-chip>
              <s-icon type="lock" slot="graphic" />
              Wallets available
            </s-chip>
          ) : null}
        </s-stack>

        {selectedWallet && (
          <s-banner tone="success" heading="Express checkout">
            Paying with {walletLabel(selectedWallet)} — gift ships with this
            order.
          </s-banner>
        )}
      </s-stack>
    </s-section>
  );

  async function onToggle(event) {
    const nextChecked = event.currentTarget.checked;
    setSaving(true);

    const result = await shopify.applyMetafieldChange({
      type: 'updateCartMetafield',
      metafield: {
        namespace: '$app',
        key: 'requestedFreeGift',
        value: nextChecked ? 'true' : 'false',
        type: 'boolean',
      },
    });

    console.log('applyMetafieldChange result', result);
    setSaving(false);
  }
}
