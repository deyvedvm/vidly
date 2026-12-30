import { User } from "../../../models/user.js";
import auth from "../../../middleware/auth.js";
import mongoose from "mongoose";

describe('auth middleware', () => {
  it('should populate req.user with the payload of a valid JWT', () => {
    const user = { 
      _id: new mongoose.Types.ObjectId().toHexString(), 
      isAdmin: true 
    };
    const token = new User(user).generateAuthToken();
    const req = {
      header: vi.fn().mockReturnValue(token)
    };
    const res = {};
    const next = vi.fn();
    
    auth(req, res, next);

    expect(req.user).toMatchObject(user);
  });
});
