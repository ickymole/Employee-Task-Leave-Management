
// Get the start of the current calendar day in Indian Standard Time
const getISTDayStart = (date = new Date()) => {
    const IST_OFFSET = 330 * 60 * 1000;

    const istDate = new Date(date.getTime() + IST_OFFSET);

    return new Date(
        Date.UTC(
            istDate.getUTCFullYear(),
            istDate.getUTCMonth(),
            istDate.getUTCDate()
        ) - IST_OFFSET
    );
};

module.exports = {
    getISTDayStart
};
