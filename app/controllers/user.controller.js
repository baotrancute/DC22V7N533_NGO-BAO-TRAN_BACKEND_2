const MongoDB = require("../utils/mongodb.util");
const UserService = require("../services/user.service");

exports.register = async (req, res) => {

const userService = new UserService(MongoDB.client);

const existingUser = await userService.findByEmail(req.body.email);

if (existingUser) {
return res.status(400).send({ message: "Email đã tồn tại" });
}

const result = await userService.create(req.body);

res.send({
message: "Đăng ký thành công",
data: result
});

};