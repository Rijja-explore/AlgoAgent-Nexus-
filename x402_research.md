# x402 and Algorand Research Notes

## Verified protocol facts

The official x402 documentation describes HTTP 402 as a payment-required response that communicates the amount, currency, destination, and other information needed for programmatic settlement. x402 V2 uses three standardized headers: `PAYMENT-REQUIRED` for base64-encoded payment requirements, `PAYMENT-SIGNATURE` for the buyer's payment payload, and `PAYMENT-RESPONSE` for the settlement response.

Algorand's x402 developer guide describes a resource server and facilitator flow: an unpaid request receives HTTP 402, a client creates and signs an Algorand payment, the resource server/facilitator verifies and settles the payment, and the resource server returns the paid response. The guide uses Algorand Testnet CAIP-2 identifier `algorand:SGO1GKSzyE7IEPItTxCByw9x8FmnrCDe` and the Testnet USDC ASA ID `10458941` in its examples. The x402 TypeScript AVM package exposes `ExactAvmScheme` for client use and `ExactAvmScheme` from `@x402/avm/exact/server` for resource-server settlement.

The x402 core TypeScript package models a route payment option with `scheme`, `payTo`, `price`, `network`, optional `maxTimeoutSeconds`, and optional `extra` fields. The Express package exports `paymentMiddleware` and `paymentMiddlewareFromConfig`.

## Sources

1. x402 HTTP 402 documentation: https://docs.x402.org/core-concepts/http-402
2. x402 seller quickstart: https://docs.x402.org/getting-started/quickstart-for-sellers
3. Algorand x402 resource guide: https://dev.algorand.co/resources/x402-on-algorand/
4. GoPlausible Algorand x402 FastAPI examples: https://github.com/GoPlausible/.github/blob/main/profile/algorand-x402-documentation/python/x402-avm-fastapi-examples-python.md
5. Algorand x402 developer resources: https://algorand.co/agentic-commerce/x402/developers
6. GoPlausible facilitator documentation: https://facilitator.goplausible.xyz/docs
