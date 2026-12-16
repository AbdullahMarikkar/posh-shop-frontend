// The parts of the Airwallex Elements script (loaded in index.html) that the
// app uses. It sets window.Airwallex when it loads.

interface AirwallexElement {
  mount(domId: string): void;
}

interface AirwallexSDK {
  init(options: { env: string; intent_id?: string; client_secret?: string }): void;
  createElement(type: 'card'): AirwallexElement;
  getElement(type: 'card'): AirwallexElement | undefined;
  confirmPaymentIntent(options: {
    element?: AirwallexElement;
    id: string;
    client_secret: string;
  }): Promise<{ error?: unknown } | undefined>;
  redirectToCheckout(options: {
    env: string;
    intent_id: string;
    client_secret: string;
    theme?: Record<string, unknown>;
  }): void;
}

declare global {
  interface Window {
    Airwallex?: AirwallexSDK;
  }
}

export {};
