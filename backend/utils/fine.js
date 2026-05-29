const calculateFine = (dueDate, returnDate = new Date()) => {
  const due = new Date(dueDate);
  const ret = new Date(returnDate);

  if (ret > due) {
    const diffTime = ret - due;
    const lateDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return lateDays * 10;
  }
  return 0;
};

module.exports = { calculateFine };
