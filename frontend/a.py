import requests
import json

# Login
login_url = "http://localhost:8000/api/auth/login/"
login_data = {
    "username": "demouser1122",
    "password": "Demo1234"
}

response = requests.post(login_url, json=login_data)
print("Login Response Status:", response.status_code)
print("Login Response:", response.json())

if response.status_code == 200:
    token = response.json()['access']
    
    # Get addresses
    addresses_url = "http://localhost:8000/api/addresses/"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    addresses_response = requests.get(addresses_url, headers=headers)
    print("\nAddresses Response Status:", addresses_response.status_code)
    print("Addresses Response:", addresses_response.json())
else:
    print("Login failed!")
