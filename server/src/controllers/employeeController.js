const mongoose = require("mongoose");
const User = require("../models/User");
const Employee = require("../models/Employee");
const handleError = require("../utils/handleError");

// Create Employee
const createEmployee = async (req, res) => {
  let session;

  try {
    const {
      name,
      email,
      password,
      employeeId,
      department,
      designation,
      phone,
      joiningDate,
    } = req.body;

       // Validate required fields and data types
    const fields = {
      name,
      email,
      password,
      employeeId,
      department,
      designation,
      phone,
      joiningDate,
    };

    for (const [field, value] of Object.entries(fields)) {
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({
          success: false,
          message: `Invalid or missing ${field}`,
        });
      }
    }

    // Normalize input
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedEmployeeId = employeeId.trim();
    const normalizedDepartment = department.trim();
    const normalizedDesignation = designation.trim();
    const normalizedPhone = phone.trim();

    // Validate name
    if (normalizedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name cannot exceed 100 characters",
      });
    }

    // Validate email
    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    // Validate password
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters",
      });
    }

    // Validate phone number
    const phoneDigits = normalizedPhone.replace(/\D/g, "");

    if (
      !/^\+?[0-9\s()-]+$/.test(normalizedPhone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number",
      });
    }

    // Validate joining date (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)) {
      return res.status(400).json({
        success: false,
        message: "Joining date must use YYYY-MM-DD format",
      });
    }

    const parsedJoiningDate = new Date(`${joiningDate}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedJoiningDate.getTime()) ||
      parsedJoiningDate.toISOString().slice(0, 10) !== joiningDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid joining date",
      });
    }

    // Check whether email already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    // Check whether employee ID already exists
    const existingEmployee = await Employee.findOne({
      employeeId: normalizedEmployeeId,
    });

    if (existingEmployee) {
      return res.status(409).json({
        success: false,
        message: "Employee ID already exists",
      });
    }

    // Start MongoDB transaction
    session = await mongoose.startSession();
    session.startTransaction();

    // Create User account
    const [user] = await User.create(
      [
        {
          name: normalizedName,
          email: normalizedEmail,
          password,
          role: "Employee",
        },
      ],
      { session },
    );

    // Create Employee profile
    const [employee] = await Employee.create(
  [
    {
      user: user._id,
      employeeId: normalizedEmployeeId,
      department: normalizedDepartment,
      designation: normalizedDesignation,
      phone: normalizedPhone,
      joiningDate: parsedJoiningDate,
    },
  ],
  { session },
);

    // Commit both records together
    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: "Employee created successfully",
      employee,
    });
  } catch (error) {
    if (session && session.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("Create Employee Error:", error);

    return handleError(res, error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const getAllEmployees = async (req, res) => {
  try {
        const { department, status } = req.query;

    // Validate pagination values
    const pageValue = req.query.page ?? "1";
    const limitValue = req.query.limit ?? "10";

    if (
      typeof pageValue !== "string" ||
      !/^[1-9]\d*$/.test(pageValue) ||
      typeof limitValue !== "string" ||
      !/^[1-9]\d*$/.test(limitValue)
    ) {
      return res.status(400).json({
        success: false,
        message: "Page and limit must be positive integers",
      });
    }

    const page = Number(pageValue);
    const limit = Number(limitValue);

    if (
      !Number.isSafeInteger(page) ||
      !Number.isSafeInteger(limit) ||
      limit > 100 ||
      !Number.isSafeInteger((page - 1) * limit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values",
      });
    }

    const skip = (page - 1) * limit;

    const filter = {};

    // Department filter with escaped regex input
    if (department !== undefined) {
      if (typeof department !== "string" || !department.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid department filter",
        });
      }

      const escapedDepartment = department.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.department = {
        $regex: escapedDepartment,
        $options: "i",
      };
    }
        // Status filter
    if (status !== undefined) {
      if (
        typeof status !== "string" ||
        !["Active", "Inactive"].includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Status must be Active or Inactive",
        });
      }

      filter.status = status;
    }
    // Get employees with pagination
    const employees = await Employee.find(filter)
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total matching employee count
    const totalEmployees = await Employee.countDocuments(filter);

    return res.status(200).json({
      success: true,
      pagination: {
        totalEmployees,
        currentPage: page,
        totalPages: Math.ceil(totalEmployees / limit),
        limit,
      },
      count: employees.length,
      employees,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const searchEmployees = async (req, res) => {
  try {
    const { search } = req.query;

       if (typeof search !== "string" || !search.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid search keyword",
      });
    }

    if (search.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search keyword cannot exceed 100 characters",
      });
    }

    const keyword = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const regex = new RegExp(keyword, "i");

    // Search User records by name or email
    const users = await User.find({
      $or: [{ name: regex }, { email: regex }],
    }).select("_id");

    const userIds = users.map((user) => user._id);

    // Search Employee records
    const employees = await Employee.find({
      $or: [
        { employeeId: regex },
        { department: regex },
        { designation: regex },
        { user: { $in: userIds } },
      ],
    })
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get Employee By ID
const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate(
      "user",
      "name email role",
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Update Employee
const updateEmployee = async (req, res) => {
  let session;

  try {
    const { name, department, designation, phone, joiningDate, status } =
      req.body;

        // Validate employee status
    if (
      status !== undefined &&
      (typeof status !== "string" ||
        !["Active", "Inactive"].includes(status))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee status",
      });
    }

    // Validate employee name
    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee name",
        });
      }
    }

    // Validate employee text fields
    const textFields = {
      department,
      designation,
      phone,
    };

    for (const [field, value] of Object.entries(textFields)) {
      if (value !== undefined && (typeof value !== "string" || !value.trim())) {
        return res.status(400).json({
          success: false,
          message: `Invalid ${field}`,
        });
      }
    }

    // Validate phone number
    if (phone !== undefined) {
      const phoneDigits = phone.trim().replace(/\D/g, "");

      if (
        !/^\+?[0-9\s()-]+$/.test(phone.trim()) ||
        phoneDigits.length < 7 ||
        phoneDigits.length > 15
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid phone number",
        });
      }
    }

    // Validate joining date
    let parsedJoiningDate;

    if (joiningDate !== undefined) {
      if (
        typeof joiningDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)
      ) {
        return res.status(400).json({
          success: false,
          message: "Joining date must use YYYY-MM-DD format",
        });
      }

      parsedJoiningDate = new Date(`${joiningDate}T00:00:00.000Z`);

      if (
        Number.isNaN(parsedJoiningDate.getTime()) ||
        parsedJoiningDate.toISOString().slice(0, 10) !== joiningDate
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid joining date",
        });
      }
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const employee = await Employee.findById(req.params.id).session(session);

    if (!employee) {
      await session.abortTransaction();

      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Update employee fields only when provided
    if (department !== undefined) employee.department = department;
    if (designation !== undefined) employee.designation = designation;
    if (phone !== undefined) employee.phone = phone;
    if (joiningDate !== undefined) {
  employee.joiningDate = parsedJoiningDate;
}
    if (status !== undefined) employee.status = status;

    // Update linked User name
    if (name !== undefined) {
      const user = await User.findById(employee.user).session(session);

      if (!user) {
        await session.abortTransaction();

        return res.status(404).json({
          success: false,
          message: "Linked user not found",
        });
      }

      user.name = name.trim();
      await user.save({ session });
    }

    await employee.save({ session });

    await session.commitTransaction();

    const updatedEmployee = await Employee.findById(employee._id).populate(
      "user",
      "name email role",
    );

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      employee: updatedEmployee,
    });
  } catch (error) {
    if (session && session.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("Update Employee Error:", error);

    return handleError(res, error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    if (employee.status === "Inactive") {
      return res.status(400).json({
        success: false,
        message: "Employee is already inactive",
      });
    }

    employee.status = "Inactive";
    await employee.save();

    return res.status(200).json({
      success: true,
      message: "Employee deactivated successfully",
      employee,
    });
  } catch (error) {
    console.error("Deactivate Employee Error:", error);
    return handleError(res, error);
  }
};

module.exports = {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  searchEmployees,
};
