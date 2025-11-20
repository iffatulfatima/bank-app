from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# In-memory database for users and their balances
fake_db = {
    "Ali": {"pin_number": "1111", "balance": 1000},
    "Zain": {"pin_number": "2222", "balance": 500},
    "Sara": {"pin_number": "2222", "balance": 1500},
}

class Transaction(BaseModel):
    sender_na: str
    pin_number: str
    receiver_na: str
    amount: float

class UserAuth(BaseModel):
    name: str
    pin_number: str

@app.post("/bank-trans")
@app.post("/bank")
def bank_transaction(transaction: Transaction):
    # Authenticate the sender
    sender = fake_db.get(transaction.sender_na)
    if not sender or sender["pin_number"] != transaction.pin_number:
        raise HTTPException(status_code=401, detail="Authentication failed")

    # Check if sender has enough balance
    if sender["balance"] < transaction.amount:
        raise HTTPException(status_code=400, detail="Insufficient funds")

    # Check if receiver exists
    receiver = fake_db.get(transaction.receiver_na)
    if not receiver:
        raise HTTPException(status_code=404, detail="Receiver not found")

    # Perform the transaction
    sender["balance"] -= transaction.amount
    receiver["balance"] += transaction.amount

    return {
        "message": "Transaction successful",
        "sender_new_balance": sender["balance"],
        "receiver_new_balance": receiver["balance"],
    }

@app.post("/authenticate")
def authenticate_user(user_auth: UserAuth):
    user = fake_db.get(user_auth.name)
    if not user or user["pin_number"] != user_auth.pin_number:
        raise HTTPException(status_code=401, detail="Authentication failed: Invalid name or pin")
    
    return {"message": "Authentication successful"}

@app.post("/user-details")
def get_user_details(user_auth: UserAuth):
    user = fake_db.get(user_auth.name)
    if not user or user["pin_number"] != user_auth.pin_number:
        raise HTTPException(status_code=401, detail="Authentication failed: Invalid name or pin")
    
    return {
        "name": user_auth.name,
        "bank_balance": user["balance"]
    }

@app.get("/users")
def get_all_users():
    """
    Returns a list of all user names.
    """
    user_names = list(fake_db.keys())
    return {"users": user_names}
