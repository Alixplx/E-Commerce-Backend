

class ApiFeatures {

    constructor(mongooseQuery, queryString) {

        this.mongooseQuery = mongooseQuery
        this.queryString = queryString
    }

    filter() {

        const queryStringObj = { ...this.queryString };
        const excludedFields = ["page", "sort", "limit", "fields", "keyword"];
        excludedFields.forEach((field) => delete queryStringObj[field]);

        Object.entries(queryStringObj).forEach(([key, value]) => {
            const match = key.match(/^(.+)\[(gte|gt|lte|lt)\]$/);
            if (!match) return;

            queryStringObj[match[1]] = {
                
                ...(queryStringObj[match[1]] || {}),
                [match[2]]: value
            };
            delete queryStringObj[key];
        });

        let queryStr = JSON.stringify(queryStringObj);
        queryStr = queryStr.replace(/"(gte|gt|lte|lt)":/g, (match, operator) => `"$${operator}":`);

        this.mongooseQuery = this.mongooseQuery.find(JSON.parse(queryStr));
        return this
    }

    sort() {

        if (this.queryString.sort) {

            // price, -sort => price -sort price - sold
            const sortBy = this.queryString.sort.split(",").join(" ")
            this.mongooseQuery = this.mongooseQuery.sort(sortBy)

        } else {

            this.mongooseQuery = this.mongooseQuery.sort("-createdAt")
        }
        return this
    }

    limitFields() {

        if (this.queryString.fields) {

            // title, ratingAerrage, imageCover, price --> title ratingAerrage imageCover price
            const fields = this.queryString.fields.split(",").join(" ")
            this.mongooseQuery = this.mongooseQuery.select(fields)

        } else {

            this.mongooseQuery = this.mongooseQuery.select("-__v")
        }
        return this
    }

    search(modelName) {

        if (this.queryString.keyword) {

            let query = {}
            const keyword = String(this.queryString.keyword).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

            if (modelName === "Products") {

                query.$or = [

                    { title: { $regex: keyword, $options: 'i'}}, // $options: "i" Means Case Insensitive (mens = MENS)
                    { description: { $regex: keyword, $options: 'i'}}
                ]

            } else {

                query = { name: { $regex: keyword, $options: 'i'}}
            }

            this.mongooseQuery = this.mongooseQuery.find(query)
        }
        return this
    }
 
    paginate(countDocuments) {

        const page = this.queryString.page * 1 || 1
        const limit = this.queryString.limit * 1 || 50
        const skip = (page - 1) * limit // (2-1) * 5 = 5
        const endIndex = page * limit // 2 * 5 = 10

        // pagination results
        const pagination = {}
        pagination.currentPage = page
        pagination.limit = limit
        // 50 / 10 = 5
        pagination.numberOfPages = Math.ceil(countDocuments / limit) // 50 / 10 = 0.2, 0.3 = 1

        // next page
        if (endIndex < countDocuments) {

            pagination.next = page + 1
        }

        // previous page
        if (skip > 0) {

            pagination.prev = page - 1
        }

        this.mongooseQuery = this.mongooseQuery.skip(skip).limit(limit)
        
        this.paginationResult = pagination
        return this
    }
}

module.exports = ApiFeatures