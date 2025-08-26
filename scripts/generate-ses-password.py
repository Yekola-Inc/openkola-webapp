#!/usr/bin/env python3
"""
Script pour générer un mot de passe SMTP pour AWS SES
Basé sur: https://docs.aws.amazon.com/ses/latest/dg/smtp-credentials.html
"""

import hmac
import hashlib
import base64
import sys

# Configuration
DATE = "11111111"
SERVICE = "ses"
MESSAGE = "SendRawEmail"
TERMINAL = "aws4_request"
VERSION = 0x04

def sign(key, msg):
    return hmac.new(key, msg.encode('utf-8'), hashlib.sha256).digest()

def calculate_key(secret_access_key, region):
    signature = sign(("AWS4" + secret_access_key).encode('utf-8'), DATE)
    signature = sign(signature, region)
    signature = sign(signature, SERVICE)
    signature = sign(signature, TERMINAL)
    signature = sign(signature, MESSAGE)
    signature_and_version = bytes([VERSION]) + signature
    smtp_password = base64.b64encode(signature_and_version)
    return smtp_password.decode('utf-8')

if __name__ == "__main__":
    # Nouvelle clé secrète AWS
    secret_key = "qEmba/zUCqXojNJmZwPrvljuBrpvpYhgevT4DFVA"
    region = "us-east-1"
    
    smtp_password = calculate_key(secret_key, region)
    
    print("=" * 60)
    print("NOUVELLES CREDENTIALS SMTP POUR AWS SES")
    print("=" * 60)
    print(f"SMTP_HOST=email-smtp.{region}.amazonaws.com")
    print(f"SMTP_PORT=587")
    print(f"SMTP_SECURE=false")
    print(f"SMTP_USERNAME=AKIA5FTZC3CFHIKNPEF7")
    print(f"SMTP_PASSWORD={smtp_password}")
    print(f"SMTP_FROM_EMAIL=noreply@openkola.com")
    print(f"SMTP_FROM_NAME=OpenKola")
    print("=" * 60)
    print("\n✅ Copiez ces valeurs dans votre fichier .env")