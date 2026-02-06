#!/usr/bin/env python3
"""
Inventario IA - Script de Inicio
Inicia backend (FastAPI) y frontend (React/Vite) automáticamente.
"""
import argparse
import os
import platform
import shutil
import socket
import subprocess
import sys
import time
import webbrowser
from pathlib import Path

# Colores para terminal
class Colors:
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    CYAN = '\033[96m'
    BOLD = '\033[1m'
    END = '\033[0m'

def color(text: str, c: str) -> str:
    """Aplica color si la terminal lo soporta."""
    if platform.system() == 'Windows':
        os.system('')  # Habilita ANSI en Windows
    return f"{c}{text}{Colors.END}"

def get_local_ip() -> str:
    """Obtiene la IP local de la máquina."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "localhost"

def check_command(cmd: str, name: str) -> bool:
    """Verifica si un comando está disponible."""
    if shutil.which(cmd):
        print(f"  {color('[OK]', Colors.GREEN)} {name} encontrado")
        return True
    print(f"  {color('[ERROR]', Colors.RED)} {name} no encontrado")
    return False

def run_process(cmd: list, cwd: Path, name: str) -> subprocess.Popen:
    """Ejecuta un proceso en background."""
    if platform.system() == 'Windows':
        return subprocess.Popen(
            cmd,
            cwd=str(cwd),
            creationflags=subprocess.CREATE_NEW_CONSOLE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
    else:
        return subprocess.Popen(
            cmd,
            cwd=str(cwd),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            start_new_session=True
        )

def install_backend_deps(root: Path) -> bool:
    """Instala dependencias del backend."""
    req_file = root / "requirements.txt"
    if not req_file.exists():
        print(f"  {color('[WARN]', Colors.YELLOW)} requirements.txt no encontrado")
        return True

    print("  Instalando dependencias Python...")
    result = subprocess.run(
        [sys.executable, "-m", "pip", "install", "-r", str(req_file), "-q"],
        cwd=str(root),
        capture_output=True
    )
    if result.returncode == 0:
        print(f"  {color('[OK]', Colors.GREEN)} Dependencias backend instaladas")
        return True
    print(f"  {color('[ERROR]', Colors.RED)} Error instalando dependencias")
    return False

def install_frontend_deps(frontend_dir: Path) -> bool:
    """Instala dependencias del frontend si es necesario."""
    node_modules = frontend_dir / "node_modules"
    if node_modules.exists():
        print(f"  {color('[OK]', Colors.GREEN)} node_modules ya existe")
        return True

    print("  Instalando dependencias npm...")
    result = subprocess.run(
        ["npm", "install"],
        cwd=str(frontend_dir),
        capture_output=True,
        shell=platform.system() == 'Windows'
    )
    if result.returncode == 0:
        print(f"  {color('[OK]', Colors.GREEN)} Dependencias frontend instaladas")
        return True
    print(f"  {color('[ERROR]', Colors.RED)} Error instalando npm")
    return False

def main():
    parser = argparse.ArgumentParser(description="Inventario IA - Script de Inicio")
    parser.add_argument("--backend-only", action="store_true", help="Solo iniciar backend")
    parser.add_argument("--frontend-only", action="store_true", help="Solo iniciar frontend")
    parser.add_argument("--no-browser", action="store_true", help="No abrir navegador")
    parser.add_argument("--backend-port", type=int, default=9000, help="Puerto backend (default: 9000)")
    parser.add_argument("--frontend-port", type=int, default=5173, help="Puerto frontend (default: 5173)")
    parser.add_argument("--skip-install", action="store_true", help="Saltar instalación de dependencias")
    args = parser.parse_args()

    # Directorio raíz del proyecto
    root = Path(__file__).parent.resolve()
    frontend_dir = root / "frontend"
    backend_dir = root / "business_backend"

    # Obtener IP
    local_ip = get_local_ip()

    # Banner
    print()
    print(color("=" * 50, Colors.CYAN))
    print(color("   INVENTARIO IA - INICIO RÁPIDO", Colors.BOLD))
    print(color(f"   Tu IP: {local_ip}", Colors.GREEN))
    print(color("=" * 50, Colors.CYAN))
    print()

    # Verificar requisitos
    print(color("[1/4] Verificando requisitos...", Colors.BOLD))
    ok = True
    if not args.frontend_only:
        ok = check_command("python", "Python") and ok
    if not args.backend_only:
        ok = check_command("node", "Node.js") and ok
        ok = check_command("npm", "npm") and ok

    if not ok:
        print(f"\n{color('[ERROR]', Colors.RED)} Faltan requisitos. Instálalos primero.")
        sys.exit(1)
    print()

    # Instalar dependencias
    if not args.skip_install:
        print(color("[2/4] Instalando dependencias...", Colors.BOLD))
        if not args.frontend_only:
            install_backend_deps(root)
        if not args.backend_only:
            install_frontend_deps(frontend_dir)
        print()

    # Iniciar servidores
    print(color("[3/4] Iniciando servidores...", Colors.BOLD))
    processes = []

    if not args.frontend_only:
        print(f"  Iniciando backend en puerto {args.backend_port}...")
        backend_cmd = [
            sys.executable, "-m", "business_backend.main",
            "--port", str(args.backend_port),
            "--host", "0.0.0.0"
        ]
        backend_proc = run_process(backend_cmd, root, "backend")
        processes.append(("BACKEND", backend_proc))
        print(f"  {color('[OK]', Colors.GREEN)} Backend iniciando...")
        time.sleep(3)  # Esperar que arranque

    if not args.backend_only:
        print(f"  Iniciando frontend en puerto {args.frontend_port}...")
        npm_cmd = "npx.cmd" if platform.system() == 'Windows' else "npx"
        frontend_cmd = [
            npm_cmd, "vite",
            "--host", "0.0.0.0",
            "--port", str(args.frontend_port)
        ]
        frontend_proc = run_process(frontend_cmd, frontend_dir, "frontend")
        processes.append(("FRONTEND", frontend_proc))
        print(f"  {color('[OK]', Colors.GREEN)} Frontend iniciando...")
        time.sleep(2)
    print()

    # Mostrar URLs
    print(color("[4/4] ¡Todo listo!", Colors.BOLD))
    print()
    print(color("=" * 50, Colors.CYAN))
    if not args.frontend_only:
        print(f"  BACKEND:  http://{local_ip}:{args.backend_port}")
        print(f"  DOCS:     http://{local_ip}:{args.backend_port}/docs")
        print(f"  GRAPHQL:  http://{local_ip}:{args.backend_port}/graphql")
    if not args.backend_only:
        print(f"  FRONTEND: http://{local_ip}:{args.frontend_port}")
    print()
    print(color("  Desde otro dispositivo en la red:", Colors.YELLOW))
    if not args.backend_only:
        print(f"  http://{local_ip}:{args.frontend_port}")
    print()
    print("  Base de datos: SQLite (automática)")
    print(f"  Archivo: {backend_dir / 'data' / 'inventario.db'}")
    print(color("=" * 50, Colors.CYAN))
    print()

    # Abrir navegador
    if not args.no_browser and not args.backend_only:
        time.sleep(1)
        webbrowser.open(f"http://localhost:{args.frontend_port}")

    # Mantener vivo
    print("Presiona Ctrl+C para detener todo...")
    print()
    try:
        while True:
            time.sleep(1)
            # Verificar que los procesos sigan vivos
            for name, proc in processes:
                if proc.poll() is not None:
                    print(f"{color('[WARN]', Colors.YELLOW)} {name} se detuvo")
    except KeyboardInterrupt:
        print()
        print(color("Deteniendo servidores...", Colors.YELLOW))
        for name, proc in processes:
            proc.terminate()
            print(f"  {name} detenido")
        print(color("¡Hasta luego!", Colors.GREEN))

if __name__ == "__main__":
    main()
