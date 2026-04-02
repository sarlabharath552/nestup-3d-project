import csv

def clean(value):
    return float(value.replace("mm", "").strip())

def parse_csv(file_path):
    objects = []

    with open(file_path, newline='') as file:
        reader = csv.DictReader(file)

        for row in reader:
            try:
                lenx = clean(row["LenX"])
                leny = clean(row["LenY"])
                lenz = clean(row["LenZ"])

                if lenx <= 0 or leny <= 0 or lenz <= 0:
                    continue

                obj = {
                    "name": row["Entity Name"],
                    "level": int(row["Level"]),
                    "dimensions": {
                        "x": lenx,
                        "y": leny,
                        "z": lenz
                    },
                    "position": {
                        "x": clean(row["X"]),
                        "y": clean(row["Y"]),
                        "z": clean(row["Z"])
                    },
                    "material": row.get("Material", "")
                }

                objects.append(obj)

            except Exception as e:
                print("Skipping bad row:", row)

    return objects