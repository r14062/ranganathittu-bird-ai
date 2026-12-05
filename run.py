"""Start the Ranganathittu Bird AI app on this computer.

    python run.py            -> http://localhost:8000 (opens your browser)
    python run.py --https    -> https://<your-wifi-ip>:8443 so phones on the same Wi-Fi can use
                                the microphone and camera (browsers only allow those over HTTPS)
"""
import argparse
import datetime
import ipaddress
import socket
import threading
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CERT_DIR = ROOT / "certs"


def lan_ip() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except OSError:
        return "127.0.0.1"


def make_cert(ip: str) -> tuple[str, str]:
    """Create a self-signed certificate for localhost + this computer's Wi-Fi IP."""
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import rsa
    from cryptography.x509.oid import NameOID

    CERT_DIR.mkdir(exist_ok=True)
    cert_path, key_path = CERT_DIR / "cert.pem", CERT_DIR / "key.pem"
    marker = CERT_DIR / "ip.txt"
    if cert_path.exists() and marker.exists() and marker.read_text() == ip:
        return str(cert_path), str(key_path)
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "Ranganathittu Bird AI (local)")])
    now = datetime.datetime.now(datetime.timezone.utc)
    cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key())
            .serial_number(x509.random_serial_number()).not_valid_before(now - datetime.timedelta(days=1))
            .not_valid_after(now + datetime.timedelta(days=825))
            .add_extension(x509.SubjectAlternativeName([
                x509.DNSName("localhost"), x509.IPAddress(ipaddress.ip_address("127.0.0.1")),
                x509.IPAddress(ipaddress.ip_address(ip))]), critical=False)
            .sign(key, hashes.SHA256()))
    key_path.write_bytes(key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.TraditionalOpenSSL,
                                           serialization.NoEncryption()))
    cert_path.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    marker.write_text(ip)
    return str(cert_path), str(key_path)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--https", action="store_true", help="serve over HTTPS for phones on the same Wi-Fi")
    p.add_argument("--port", type=int, default=None)
    p.add_argument("--no-browser", action="store_true")
    a = p.parse_args()

    import uvicorn
    ip = lan_ip()
    port = a.port or (8443 if a.https else 8000)
    scheme = "https" if a.https else "http"
    ssl = make_cert(ip) if a.https else (None, None)

    phone_url = f"{scheme}://{ip}:{port}/"
    print("\n  Ranganathittu Bird Sanctuary - AI Bird Identification")
    print(f"  On this computer : {scheme}://localhost:{port}/")
    print(f"  On phones (same Wi-Fi): {phone_url}")
    if not a.https:
        print("  Tip: run 'python run.py --https' so phones can use the microphone and camera.")
    else:
        print("  Phones will warn about the certificate once - choose 'Advanced' > 'Proceed'.")
    try:
        import qrcode
        q = qrcode.QRCode(border=1)
        q.add_data(phone_url)
        print("\n  Scan to open on a phone:")
        q.print_ascii(invert=True)
    except Exception:
        pass
    print("  Press Ctrl+C to stop.\n")

    if not a.no_browser:
        threading.Timer(1.5, lambda: webbrowser.open(f"{scheme}://localhost:{port}/")).start()
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=port, ssl_certfile=ssl[0], ssl_keyfile=ssl[1],
                app_dir=str(ROOT))


if __name__ == "__main__":
    main()
