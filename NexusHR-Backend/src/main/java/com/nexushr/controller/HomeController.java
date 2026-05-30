package com.nexushr.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class HomeController {

    // Forward all non-API and non-static requests to React index.html
    @RequestMapping(value = { "/", "/login", "/register", "/employees", "/departments", "/leave-requests", "/payroll", "/performance" })
    public String index() {
        return "forward:/index.html";
    }
}
