"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountStatus = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["STUDENT"] = "student";
    UserRole["SERVANT"] = "servant";
    UserRole["LEADER"] = "leader";
    UserRole["ADMIN"] = "admin";
    UserRole["SUPER_ADMIN"] = "super_admin";
})(UserRole || (exports.UserRole = UserRole = {}));
var AccountStatus;
(function (AccountStatus) {
    AccountStatus["ACTIVE"] = "active";
    AccountStatus["PENDING_VERIFICATION"] = "pending_verification";
    AccountStatus["SUSPENDED"] = "suspended";
    AccountStatus["DISABLED"] = "disabled";
})(AccountStatus || (exports.AccountStatus = AccountStatus = {}));
//# sourceMappingURL=roles.enum.js.map