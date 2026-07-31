import networkx as nx
import matplotlib.pyplot as plt

G = nx.Graph()

stations = [
    "Chennai",
    "Arakkonam",
    "Katpadi",
    "Jolarpettai",
    "Salem",
    "Erode",
    "Coimbatore",
    "Chengalpattu",
    "Villupuram",
    "Trichy"
]

G.add_nodes_from(stations)

tracks = [
    ("Chennai", "Arakkonam"),
    ("Arakkonam", "Katpadi"),
    ("Katpadi", "Jolarpettai"),
    ("Jolarpettai", "Salem"),
    ("Salem", "Erode"),
    ("Erode", "Coimbatore"),
    ("Chennai", "Chengalpattu"),
    ("Chengalpattu", "Villupuram"),
    ("Villupuram", "Trichy"),
    ("Trichy", "Salem")
]

G.add_edges_from(tracks)

plt.figure(figsize=(12, 8))

pos = nx.spring_layout(G, seed=42)

nx.draw_networkx_nodes(
    G,
    pos,
    node_size=2500
)

nx.draw_networkx_edges(
    G,
    pos,
    width=2
)

nx.draw_networkx_labels(
    G,
    pos,
    font_size=10
)

plt.title("AI-Powered Railway Digital Twin")
plt.axis("off")
plt.show()