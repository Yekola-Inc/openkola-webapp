#!/usr/bin/env python3
"""
Script officiel AWS pour convertir une AWS Secret Access Key en mot de passe SMTP pour SES
Source: Documentation AWS SES
"""

import sys
import hmac
import hashlib
import base64

# Valeurs utilisées par l'algorithme de génération de signature.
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

def main():
    if len(sys.argv) < 3:
        print("Usage: python3 aws-ses-smtp-generator.py <SECRET_ACCESS_KEY> <REGION>")
        print("Example: python3 aws-ses-smtp-generator.py MySecretKey us-east-1")
        sys.exit(1)
    
    secret = sys.argv[1]
    region = sys.argv[2]
    
    print(calculate_key(secret, region))

if __name__ == "__main__":
    # Si appelé sans arguments, utiliser les valeurs de notre nouvelle clé
    if len(sys.argv) == 1:
        secret_key = "Oh/2y2e3uZwuQeX2pe0Rxjt3+vELUv4s6K6MPBbc"
        region = "us-east-1"
        smtp_password = calculate_key(secret_key, region)
        print("=" * 60)
        print("SMTP Credentials for AWS SES")
        print("=" * 60)
        print(f"SMTP Username: AKIA5FTZC3CFAJO2TOX5")
        print(f"SMTP Password: {smtp_password}")
        print("=" * 60)
    else:
        main()