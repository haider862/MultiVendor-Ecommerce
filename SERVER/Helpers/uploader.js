import multer from 'multer'
import fs from 'fs'

// Folder and file names come from the request: keep them inside ./uploads
const safe = (name) => String(name).replace(/[^\w.-]/g, '').replace(/\.{2,}/g, '.')

const productsStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        var dir = `./uploads/product/${safe(req.body.uni_id_1)}${safe(req.body.uni_id_2)}`;

        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, {
                recursive: true
            });
        }
        cb(null, `./uploads/product/${safe(req.body.uni_id_1)}${safe(req.body.uni_id_2)}`);
    },

    filename: function (req, file, cb) {
        cb(null, safe(req.body.uni_id_1) + file.originalname);
    }
});

const categoryStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        var dir = `./uploads/category/${safe(req.body.uni_id1)}${safe(req.body.uni_id2)}`;

        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, {
                recursive: true
            });
        }
        cb(null, `./uploads/category/${safe(req.body.uni_id1)}${safe(req.body.uni_id2)}`);
    },

    filename: function (req, file, cb) {
        cb(null, file.originalname);
    }
});

const extraStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        var dir = `./uploads/${safe(req.body.for)}/${safe(req.body.uni_id)}`;

        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, {
                recursive: true
            });
        }
        cb(null, `./uploads/${safe(req.body.for)}/${safe(req.body.uni_id)}`);
    },

    filename: function (req, file, cb) {
        cb(null, file.originalname);
    }
});

const bannerStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        var dir = `./uploads/banner`;

        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, {
                recursive: true
            });
        }
        cb(null, `./uploads/banner`);
    },

    filename: function (req, file, cb) {
        cb(null, `${safe(req.body.uni_id)}${file.originalname}`);
    }
});

export default {
    products: multer({
        storage: productsStorage
    }),
    categories: multer({
        storage: categoryStorage
    }),
    extra: multer({
        storage: extraStorage
    }),
    banner: multer({
        storage: bannerStorage
    })
}