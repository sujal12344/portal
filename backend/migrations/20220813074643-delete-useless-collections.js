module.exports = {
    async up(db, _client) {
        db.dropCollection('tour');
        db.dropCollection('landing-links');
        db.dropCollection('landing-guide-link');
    },

    async down(_db, _client) {},
};
