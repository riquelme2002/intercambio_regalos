from flask import Flask, render_template, request, jsonify
import random

app = Flask(__name__)

participantes = ["Diego", "Chino", "David", "Lalo", "Ricardo"]
asignaciones = {}
vistos = {nombre: False for nombre in participantes}

def generar_asignaciones(lista):
    global asignaciones
    receptores = lista[:]
    valido = False
    while not valido:
        random.shuffle(receptores)
        valido = all(a != b for a, b in zip(lista, receptores))
    asignaciones = dict(zip(lista, receptores))

generar_asignaciones(participantes)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/revelar", methods=["POST"])
def revelar():
    nombre = request.json.get("nombre", "").strip()
    if nombre not in participantes:
        return jsonify({"error": "Nombre no encontrado"})
    vistos[nombre] = True
    return jsonify({"destino": asignaciones[nombre]})

@app.route("/admin")
def admin():
    clave = request.args.get("pass")
    if clave != "navidad2025":
        return "Acceso denegado 🔒"
    tabla = "<h2>🎄 Estado del Intercambio</h2><table border='1' style='border-collapse:collapse; padding:6px;'>"
    tabla += "<tr><th>Participante</th><th>Le toca regalar a</th><th>¿Ya vio su resultado?</th></tr>"
    for nombre in participantes:
        destino = asignaciones[nombre]
        estado = "✅" if vistos[nombre] else "⏳"
        tabla += f"<tr><td>{nombre}</td><td>{destino}</td><td>{estado}</td></tr>"
    tabla += "</table>"
    return tabla

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
