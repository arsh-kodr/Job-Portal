import { Company } from "../models/company.model.js";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudnary.js";

// export const registerCompany = async (req, res) => {
//   try {
//     const { companyName } = req.body;
//     if (!companyName) {
//       return res
//         .status(400)
//         .json({ message: "Please fill all the fields", success: false });
//     }
//     let company = await Company.findOne({ name:companyName });
//     if (company) {
//       return res
//         .status(400)
//         .json({ message: "Company already exists", success: false });
//     }
//     company = await Company.create({
//       name: companyName,
//       userId: req.id,
//     });
//     return res
//       .status(201)
//       .json({
//         message: "Company registered successfully",
//         success: true,
//         company,
//       });
//   } catch (error) {
//     console.log(error);
//     return res
//       .status(500)
//       .json({
//         message: "Internal Server Error",
//         success: false,
//         error: error.message,
//       });
//   }
// };


export const registerCompany = async (req, res) => {
  try {
    const { name, description, website, location } = req.body;
    
    if (!name) {
      return res
        .status(400)
        .json({ message: "Company name is required", success: false });
    }

    let company = await Company.findOne({ name });
    
    if (company) {
      return res
        .status(400)
        .json({ message: "Company already exists", success: false });
    }

    company = await Company.create({
      name,
      description,
      website,
      location,
      userId: req.id,
    });

    return res.status(201).json({
      message: "Company registered successfully",
      success: true,
      company,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
      error: error.message,
    });
  }
};


export const getCompany = async (req, res) => {
    try {
        // logged in user id 
        const userId = req.id;
        const companys = await Company.find({ userId });
        if (!companys) {
            return res
                .status(400)
                .json({ message: "Company not found", success: false });
        }
        return res
            .status(200)
            .json({ message: "Company found", success: true, companys });
    } catch (error) {
        console.log(error);
        return res
            .status(500)
            .json({ message: "Internal Server Error", success: false, error: error.message });
    }
}


// get company by id 
export const getCompanyById = async (req, res) => {
    try {
        const { id } = req.params;
        const company = await Company.findById(id);
        if (!company) {
            return res
                .status(400)
                .json({ message: "Company not found", success: false });
        }
        return res
            .status(200)
            .json({ message: "Company found", success: true, company });
    } catch (error) {
        console.log(error);
        return res
            .status(500)
            .json({ message: "Internal Server Error", success: false, error: error.message });
    }
}


// update company 
// export const updateCompany = async(req, res)=>{
//     try {
//         const {name, description, location, website} = req.body;
//         const file = req.file;
//         // here cloudnary comes
//         const fileUri = getDataUri(file);
//         const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
//         const logo = cloudResponse.secure_url;

//         const updateData = { name, description, website, location, logo };
//         const company = await Company.findByIdAndUpdate(req.params.id, updateData, { new: true });
//         if (!company) {
//             return res
//                 .status(400)
//                 .json({ message: "Company not found", success: false });
//         }
//         return res
//             .status(200)
//             .json({ message: "Company updated successfully", success: true, company });
//     } catch (error) {
//         console.log(error);
//         return res
//             .status(500)
//             .json({ message: "Internal Server Error", success: false, error: error.message });
//     }
// }



export const updateCompany = async (req, res) => {
  try {
      const { name, description, location, website } = req.body;
      const { id } = req.params;
      
      // Check if company exists
      const existingCompany = await Company.findById(id);
      if (!existingCompany) {
          return res.status(404).json({ 
              success: false,
              message: "Company not found" 
          });
      }

      // Check if the user owns the company
      if (existingCompany.userId.toString() !== req.id) {
          return res.status(403).json({ 
              success: false,
              message: "Unauthorized: You can only update your own company" 
          });
      }

      const updateData = { name, description, website, location };

      // Handle logo upload only if file exists in the request
      if (req.file) {
          try {
              const fileUri = getDataUri(req.file);
              const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
              updateData.logo = cloudResponse.secure_url;
              
              // Delete old logo from cloudinary if it exists
              if (existingCompany.logo) {
                  const publicId = existingCompany.logo.split('/').pop().split('.')[0];
                  await cloudinary.uploader.destroy(publicId).catch(console.error);
              }
          } catch (uploadError) {
              console.error('Error uploading file:', uploadError);
              return res.status(500).json({ 
                  success: false, 
                  message: "Error uploading company logo" 
              });
          }
      }

      // Update company
      const updatedCompany = await Company.findByIdAndUpdate(
          id, 
          { $set: updateData },
          { 
              new: true,
              runValidators: true
          }
      ).select('-__v');

      res.status(200).json({ 
          success: true, 
          message: "Company updated successfully", 
          company: updatedCompany 
      });

  } catch (error) {
      console.error('Update company error:', error);
      
      if (error.name === 'ValidationError') {
          const messages = Object.values(error.errors).map(val => val.message);
          return res.status(400).json({
              success: false,
              message: "Validation error",
              errors: messages
          });
      }

      if (error.code === 11000) {
          return res.status(400).json({
              success: false,
              message: "Company with this name already exists"
          });
      }

      res.status(500).json({ 
          success: false, 
          message: "Internal Server Error",
          error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
  }
};