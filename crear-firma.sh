#!/bin/sh
# Crea la firma de GiopsycoTech fuera del repositorio. Ejecutar una sola vez.
F="$HOME/firma.jks"
if [ -e "$F" ]; then echo "Ya existe $F. Muevela o renombrala antes de crear otra."; exit 1; fi
keytool -genkeypair -keystore "$F" -alias fono -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=GiopsycoTech, O=GiopsycoTech, C=CL"
