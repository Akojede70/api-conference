import { useEffect, useState } from "react";
import { verifyMonnifyTransaction } from "../../service/payment";
import Alert from "../helpers/alert";

/**
 * Monnify checkout is a full-page redirect, not an in-page modal like
 * Paystack's inline SDK — the browser leaves the app and comes back to
 * whatever page it started on, with `paymentReference` appended to the URL.
 * Mounted once here (inside Layout, which every authenticated page uses)
 * rather than inside each payment modal, since a page can render many
 * payment-modal instances (one per card) that would otherwise all race to
 * verify the same returning reference.
 */
const MonnifyRedirectHandler = () => {
  const [alert, setAlert] = useState<{
    message: string;
    status: string;
  } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentReference = params.get("paymentReference");
    if (!paymentReference) return;

    params.delete("paymentReference");
    params.delete("transactionReference");
    const newSearch = params.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${newSearch ? `?${newSearch}` : ""}${window.location.hash}`,
    );

    verifyMonnifyTransaction(paymentReference)
      .then((response) => {
        const isOrder = response?.type === "book-order";
        setAlert(
          response?.success
            ? {
                message: isOrder
                  ? "Payment successful! Your order has been placed and is being prepared for delivery."
                  : "Payment successful! Your access has been activated.",
                status: "success",
              }
            : {
                message: "Payment was not completed.",
                status: "error",
              },
        );
      })
      .catch(() => {
        setAlert({
          message:
            "We couldn't confirm your Monnify payment. If you were charged, please contact support.",
          status: "error",
        });
      });
  }, []);

  useEffect(() => {
    if (!alert) return;
    const timer = setTimeout(() => setAlert(null), 6000);
    return () => clearTimeout(timer);
  }, [alert]);

  if (!alert) return null;
  return <Alert message={alert.message} status={alert.status} />;
};

export default MonnifyRedirectHandler;
