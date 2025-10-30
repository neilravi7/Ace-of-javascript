class IndexDBWrapper{
    constructor(dbName="user-auth", storeName="users", version=1){
        this.dbName = dbName;
        this.storeName = storeName;
        this.version = version;
        this.db = null;
    }
    async init(){
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if(!db.objectStoreNames.contains(this.storeName)){
                    const objectStore = db.createObjectStore(this.storeName, { keyPath: "email" });
                    objectStore.createIndex("email", "email", { unique: true });
                }
            };
            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve();
            };

            request.onerror = (e) => {
                reject(e);
            };
        });
    }
    
    async isRecordExist(email){
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.storeName, "readwrite");
            const store = tx.objectStore(this.storeName);
            const request = store.get(email);
            request.onsuccess = () => resolve(request.result.email);
            request.onerror = () => reject(request.error);
        });


    }

    async add(data){
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.storeName, "readwrite");
            const store = tx.objectStore(this.storeName);
            const request = store.add(data);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);

        });
    }

    async get(email){
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.storeName, "readwrite");
            const store = tx.objectStore(this.storeName);
            const request = store.get(email);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async delete(email){
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.storeName, 'readwrite');
            const store = tx.objectStore(this.storeName);
            const request = store.delete(email);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.resolve);
        });

    }
    
}

class Authentication{
    constructor(){
        this.user = null;
        this.loggedInUserList = [];
    }

    isUserAuthenticated(email){
        const loggedInUsers = this.loggedInUserList.filter((user) => email === user.email);
        return loggedInUsers.length !== 0 ? true : false;
    }

    async setPassword(password){
        const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
        return hash;
    }

    async register({email, password, name}){
        try{
            const db = new IndexDBWrapper();
            await db.init();
            
            let user = await db.add({
                email:email,
                password:password,
                name:name
            });
            console.log(user);
        }catch (e) {
            console.log(e.message);
        }        
    }

    async getUser(email){
        try{
            const db = new IndexDBWrapper();
            await db.init();
            let user = await db.get(email);
            console.log(user);
        }catch (e) {
            console.log(e.message);
        }
    }

    async login({email, password}){
        try{
            const db = new IndexDBWrapper();
            await db.init()
            let user = await db.get(email);
            if(user.password === password){
                console.log("You logged in successfully");
                this.user = user;
                this.loggedInUserList.push(user);
            }else{
                console.log("Incorrect Credentials");
                console.log("Try Again");
            }
        }catch(e){
            console.log(e.message);
        }
    }
}

const user = new Authentication();
user.register({email:'neilravi@gmail.com', password:'debianSarge', name:"Denis"});
user.login( {email:"neilravi@gmail.com", password:"debian"} ); // incorrect password
user.login( {email:"neilravi@gmail.com", password:"debianSarge"} ); // You Logged in Successfully
user.get('neilravi@gmail.com'); // get user details;
user.isUserAuthenticated('some_email@gmail.com'); // true/false