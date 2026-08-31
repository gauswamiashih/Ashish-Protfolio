from flask import Flask, request, jsonify, make_response
import os
import datetime
import jwt
from functools import wraps
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from mood_detect import detect_mood

app = Flask(__name__, static_folder='../frontend', static_url_path='/')

# Configuration
app.config['SECRET_KEY'] = 'super-secret-zenix-key-12345'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///zenix.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Database Model
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    is_admin = db.Column(db.Boolean, default=False)

# Initialize DB
with app.app_context():
    db.create_all()
    # Create default admin if it doesn't exist
    if not User.query.filter_by(username='admin').first():
        admin_user = User(
            username='admin', 
            password_hash=generate_password_hash('admin123'),
            is_admin=True
        )
        db.session.add(admin_user)
        db.session.commit()

# Decorator for JWT Auth
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        # Check header
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(" ")[1]
        
        if not token:
            return jsonify({'error': 'Token is missing!'}), 401
        
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.filter_by(username=data['username']).first()
            if not current_user:
                return jsonify({'error': 'User no longer exists!'}), 401
        except Exception as e:
            return jsonify({'error': 'Token is invalid!', 'details': str(e)}), 401

        return f(current_user, *args, **kwargs)
    return decorated

@app.route('/')
def serve_index():
    return app.send_static_file('index.html')

@app.route('/<path:path>')
def serve_frontend(path):
    target_path = os.path.join(app.static_folder, path)
    if os.path.exists(target_path):
        return app.send_static_file(path)
    return app.send_static_file('index.html')

@app.route('/api/mood_detect', methods=['POST'])
def mood_detect_api():
    if 'audio' not in request.files:
        return jsonify({'error': 'No audio file uploaded'}), 400

    audio_file = request.files['audio']

    if audio_file.filename == '':
        return jsonify({'error': 'Empty audio file'}), 400

    try:
        mood = detect_mood(audio_file)
        return jsonify({'mood': mood})
    except Exception as e:
        return jsonify({'error': 'Mood detection failed', 'details': str(e)}), 500

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json(force=True)
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400

    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Username already exists'}), 400

    hashed_password = generate_password_hash(password)
    new_user = User(username=username, password_hash=hashed_password)
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({'message': 'Signup successful'})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json(force=True)
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400

    user = User.query.filter_by(username=username).first()

    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({'error': 'Invalid credentials'}), 401

    token = jwt.encode({
        'username': user.username,
        'is_admin': user.is_admin,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm="HS256")

    return jsonify({'message': 'Login successful', 'token': token, 'is_admin': user.is_admin})

@app.route('/api/users', methods=['GET'])
@token_required
def get_users(current_user):
    if not current_user.is_admin:
        return jsonify({'error': 'Admin access required'}), 403
        
    users = User.query.all()
    users_public = [{'username': u.username, 'is_admin': u.is_admin} for u in users]
    return jsonify(users_public)

@app.route('/api/users/delete', methods=['POST'])
@token_required
def delete_user(current_user):
    if not current_user.is_admin:
        return jsonify({'error': 'Admin access required'}), 403

    data = request.get_json(force=True)
    username = data.get('username', '').strip()

    if not username:
        return jsonify({'error': 'Username required'}), 400
        
    if username == current_user.username:
         return jsonify({'error': 'Cannot delete your own account'}), 400

    user_to_delete = User.query.filter_by(username=username).first()
    
    if not user_to_delete:
        return jsonify({'error': 'User not found'}), 404

    db.session.delete(user_to_delete)
    db.session.commit()
    
    return jsonify({'message': f'User "{username}" deleted successfully'})

@app.route('/api/users/export', methods=['GET'])
@token_required
def export_users(current_user):
    if not current_user.is_admin:
        return jsonify({'error': 'Admin access required'}), 403

    users = User.query.all()
    # DO NOT EXPORT PASSWORD HASHES
    csv_data = "id,username,is_admin\n"
    for u in users:
        csv_data += f"{u.id},{u.username},{u.is_admin}\n"
        
    response = make_response(csv_data)
    response.headers['Content-Type'] = 'text/csv'
    response.headers['Content-Disposition'] = 'attachment; filename=users.csv'
    return response

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
