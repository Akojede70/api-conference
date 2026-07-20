export const getDeliveryRange = (startOffset = 5, endOffset = 7) => {
  const today = new Date();
  const startDate = new Date(today);
  const endDate = new Date(today);

  startDate.setDate(today.getDate() + startOffset);
  endDate.setDate(today.getDate() + endOffset);

  const formatDate = (date: Date) => {
    const month = date.toLocaleString("default", { month: "short" });
    const day = date.getDate();
    return `${month} ${day}`;
  };

  return {
    start: formatDate(startDate),
    end: formatDate(endDate),
    rangeText: `${formatDate(startDate)} – ${formatDate(endDate)}`,
  };
};
