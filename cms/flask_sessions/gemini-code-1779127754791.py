import os
import re
import json
import pandas as pd

def parse_serialized_file(file_path):
    filename = os.path.basename(file_path)
    
    with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
    
    # Check if the file contains actual user data payload
    if "user" not in content:
        return None
        
    # Extract fields using regex to bypass binary noise
    is_permanent = "_permanent" in content
    email_match = re.search(r'email[^\w]*([\w\.\-]+@[\w\.\-]+)', content)
    role_match = re.search(r'role[^\w]*(\w+)', content)
    
    # Handle varying name structures
    name_match = re.search(r'name[^\w]*([A-Za-z0-9 ]+)', content)
    
    return {
        "file_id": filename,
        "is_permanent": is_permanent,
        "name": name_match.group(1).strip() if name_match else None,
        "email": email_match.group(1).strip() if email_match else None,
        "role": role_match.group(1).strip() if role_match else None
    }

def convert_directory(directory_path):
    records = []
    for file in os.listdir(directory_path):
        file_path = os.path.join(directory_path, file)
        if os.path.isfile(file_path):
            parsed = parse_serialized_file(file_path)
            if parsed:
                records.append(parsed)
                
    # Convert to DataFrame for easy export to CSV or JSON
    df = pd.DataFrame(records)
    return df

# Example usage:
# df = convert_directory('./path_to_your_files')
# df.to_json('antigravity_ready.json', orient='records', indent=2)