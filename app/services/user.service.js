const { ObjectId } = require("mongodb");

class UserService {
constructor(client) {
this.User = client.db().collection("users");
}

async create(payload) {

const user = {
username: payload.username,
email: payload.email,
password: payload.password
};

return await this.User.insertOne(user);

}

async findByEmail(email) {

return await this.User.findOne({ email: email });

}

}

module.exports = UserService;