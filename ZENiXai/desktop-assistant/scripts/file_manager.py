import tkinter as tk
from tkinter import filedialog
import os

def open_folder():
    folder = filedialog.askdirectory()
    if folder:
        os.startfile(folder)

root = tk.Tk()
root.title("ZENiX File Manager")
root.geometry("300x200")

tk.Button(root, text="Open Folder", command=open_folder).pack(pady=40)
tk.Button(root, text="Exit", command=root.quit).pack()

root.mainloop()