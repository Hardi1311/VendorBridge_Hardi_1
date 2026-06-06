-- VendorBridge Procurement Platform - PostgreSQL Schema
-- Production-ready schema with proper constraints, indexes, and data types

-- ============================================================================
-- ENUM TYPES
-- ============================================================================

CREATE TYPE user_role AS ENUM ('admin', 'procurement_manager', 'vendor', 'viewer');

CREATE TYPE rfq_status AS ENUM ('draft', 'published', 'closed', 'awarded', 'cancelled');

CREATE TYPE quote_status AS ENUM ('submitted', 'accepted', 'rejected', 'withdrawn');

CREATE TYPE po_status AS ENUM ('pending', 'confirmed', 'processing', 'completed', 'cancelled');

CREATE TYPE invoice_status AS ENUM ('draft', 'submitted', 'approved', 'paid', 'overdue', 'cancelled');

CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TYPE approval_type AS ENUM ('rfq', 'quote', 'purchase_order', 'invoice');

-- ============================================================================
-- TABLES
-- ============================================================================

-- Users table: Stores user account information
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'viewer',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Vendors table: Stores vendor information
CREATE TABLE vendors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100),
    rating DECIMAL(3, 2) DEFAULT 0.00,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RFQs (Request for Quotes) table: Stores procurement requests
CREATE TABLE rfqs (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    budget DECIMAL(12, 2),
    deadline DATE NOT NULL,
    status rfq_status NOT NULL DEFAULT 'draft',
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP WITH TIME ZONE,
    closed_at TIMESTAMP WITH TIME ZONE
);

-- Vendor Quotes table: Stores vendor responses to RFQs
CREATE TABLE vendor_quotes (
    id SERIAL PRIMARY KEY,
    rfq_id INTEGER NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
    vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
    price DECIMAL(12, 2) NOT NULL,
    terms TEXT,
    status quote_status NOT NULL DEFAULT 'submitted',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(rfq_id, vendor_id),
    CONSTRAINT price_positive CHECK (price > 0)
);

-- Purchase Orders table: Stores confirmed purchase orders
CREATE TABLE purchase_orders (
    id SERIAL PRIMARY KEY,
    rfq_id INTEGER NOT NULL REFERENCES rfqs(id) ON DELETE RESTRICT,
    vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
    po_number VARCHAR(50) NOT NULL UNIQUE,
    amount DECIMAL(12, 2) NOT NULL,
    status po_status NOT NULL DEFAULT 'pending',
    payment_terms VARCHAR(255),
    delivery_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT amount_positive CHECK (amount > 0)
);

-- Invoices table: Stores vendor invoices
CREATE TABLE invoices (
    id SERIAL PRIMARY KEY,
    purchase_order_id INTEGER NOT NULL REFERENCES purchase_orders(id) ON DELETE RESTRICT,
    vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
    invoice_number VARCHAR(50) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    status invoice_status NOT NULL DEFAULT 'draft',
    due_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    paid_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(invoice_number, vendor_id),
    CONSTRAINT amount_positive CHECK (amount > 0)
);

-- Approvals table: Stores approval workflows
CREATE TABLE approvals (
    id SERIAL PRIMARY KEY,
    type approval_type NOT NULL,
    related_id INTEGER NOT NULL,
    requested_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    approver INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status approval_status NOT NULL DEFAULT 'pending',
    comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP WITH TIME ZONE
);

-- Audit Logs table: Stores system audit trail
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id INTEGER NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    changes JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);

-- Vendors indexes
CREATE INDEX idx_vendors_email ON vendors(email);
CREATE INDEX idx_vendors_is_active ON vendors(is_active);
CREATE INDEX idx_vendors_rating ON vendors(rating);
CREATE INDEX idx_vendors_city ON vendors(city);

-- RFQs indexes
CREATE INDEX idx_rfqs_status ON rfqs(status);
CREATE INDEX idx_rfqs_created_by ON rfqs(created_by);
CREATE INDEX idx_rfqs_deadline ON rfqs(deadline);
CREATE INDEX idx_rfqs_created_at ON rfqs(created_at);

-- Vendor Quotes indexes
CREATE INDEX idx_vendor_quotes_rfq_id ON vendor_quotes(rfq_id);
CREATE INDEX idx_vendor_quotes_vendor_id ON vendor_quotes(vendor_id);
CREATE INDEX idx_vendor_quotes_status ON vendor_quotes(status);
CREATE INDEX idx_vendor_quotes_price ON vendor_quotes(price);

-- Purchase Orders indexes
CREATE INDEX idx_purchase_orders_rfq_id ON purchase_orders(rfq_id);
CREATE INDEX idx_purchase_orders_vendor_id ON purchase_orders(vendor_id);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX idx_purchase_orders_po_number ON purchase_orders(po_number);
CREATE INDEX idx_purchase_orders_created_at ON purchase_orders(created_at);

-- Invoices indexes
CREATE INDEX idx_invoices_purchase_order_id ON invoices(purchase_order_id);
CREATE INDEX idx_invoices_vendor_id ON invoices(vendor_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_invoice_number ON invoices(invoice_number);
CREATE INDEX idx_invoices_due_date ON invoices(due_date);

-- Approvals indexes
CREATE INDEX idx_approvals_type ON approvals(type);
CREATE INDEX idx_approvals_status ON approvals(status);
CREATE INDEX idx_approvals_requested_by ON approvals(requested_by);
CREATE INDEX idx_approvals_approver ON approvals(approver);
CREATE INDEX idx_approvals_created_at ON approvals(created_at);

-- Audit Logs indexes
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX idx_audit_logs_entity_id ON audit_logs(entity_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_composite ON audit_logs(entity_type, entity_id, created_at);

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View for active RFQs with quote count
CREATE VIEW rfq_summary AS
SELECT 
    r.id,
    r.title,
    r.status,
    r.budget,
    r.deadline,
    COUNT(vq.id) as quote_count,
    u.name as created_by_name,
    r.created_at
FROM rfqs r
LEFT JOIN vendor_quotes vq ON r.id = vq.rfq_id
LEFT JOIN users u ON r.created_by = u.id
GROUP BY r.id, r.title, r.status, r.budget, r.deadline, u.name, r.created_at;

-- View for vendor performance metrics
CREATE VIEW vendor_performance AS
SELECT 
    v.id,
    v.name,
    COUNT(DISTINCT vq.rfq_id) as total_quotes,
    COUNT(DISTINCT CASE WHEN vq.status = 'accepted' THEN vq.id END) as accepted_quotes,
    COUNT(DISTINCT po.id) as total_pos,
    AVG(vq.price) as avg_quote_price,
    v.rating
FROM vendors v
LEFT JOIN vendor_quotes vq ON v.id = vq.vendor_id
LEFT JOIN purchase_orders po ON v.id = po.vendor_id
WHERE v.is_active = true
GROUP BY v.id, v.name, v.rating;

-- View for pending approvals
CREATE VIEW pending_approvals AS
SELECT 
    a.id,
    a.type,
    a.related_id,
    u_req.name as requested_by,
    u_app.name as approver_name,
    a.status,
    a.created_at
FROM approvals a
LEFT JOIN users u_req ON a.requested_by = u_req.id
LEFT JOIN users u_app ON a.approver = u_app.id
WHERE a.status = 'pending'
ORDER BY a.created_at ASC;

-- View for invoice aging report
CREATE VIEW invoice_aging AS
SELECT 
    i.id,
    i.invoice_number,
    v.name as vendor_name,
    i.amount,
    i.status,
    i.due_date,
    CURRENT_DATE - i.due_date as days_overdue,
    CASE 
        WHEN i.due_date < CURRENT_DATE AND i.status != 'paid' THEN 'OVERDUE'
        WHEN i.due_date - CURRENT_DATE <= 7 AND i.status != 'paid' THEN 'DUE_SOON'
        ELSE 'CURRENT'
    END as age_category
FROM invoices i
JOIN vendors v ON i.vendor_id = v.id
WHERE i.status != 'cancelled'
ORDER BY i.due_date ASC;

-- ============================================================================
-- FUNCTIONS FOR MAINTAINING UPDATED_AT TIMESTAMPS
-- ============================================================================

-- Create trigger function for updating updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for automatically updating updated_at
CREATE TRIGGER trigger_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_vendors_updated_at
BEFORE UPDATE ON vendors
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_rfqs_updated_at
BEFORE UPDATE ON rfqs
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_vendor_quotes_updated_at
BEFORE UPDATE ON vendor_quotes
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_purchase_orders_updated_at
BEFORE UPDATE ON purchase_orders
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_invoices_updated_at
BEFORE UPDATE ON invoices
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_approvals_updated_at
BEFORE UPDATE ON approvals
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE users IS 'Stores system users and their roles';
COMMENT ON TABLE vendors IS 'Stores vendor information and ratings';
COMMENT ON TABLE rfqs IS 'Stores procurement requests for quotes';
COMMENT ON TABLE vendor_quotes IS 'Stores vendor responses to RFQs';
COMMENT ON TABLE purchase_orders IS 'Stores confirmed purchase orders';
COMMENT ON TABLE invoices IS 'Stores vendor invoices for payment';
COMMENT ON TABLE approvals IS 'Stores approval workflow records';
COMMENT ON TABLE audit_logs IS 'Stores system audit trail for compliance';

COMMENT ON COLUMN rfqs.deadline IS 'Deadline for vendors to submit quotes';
COMMENT ON COLUMN purchase_orders.po_number IS 'Unique purchase order identifier (e.g., PO-2024-001)';
COMMENT ON COLUMN invoices.due_date IS 'Payment due date for the invoice';
COMMENT ON COLUMN audit_logs.changes IS 'JSON object storing before/after values of changes';

-- ============================================================================
-- SAMPLE QUERY PATTERNS
-- ============================================================================

-- Get pending RFQs with their quotes
-- SELECT r.id, r.title, COUNT(vq.id) as quote_count
-- FROM rfqs r
-- LEFT JOIN vendor_quotes vq ON r.id = vq.rfq_id
-- WHERE r.status = 'published' AND r.deadline >= CURRENT_DATE
-- GROUP BY r.id, r.title;

-- Get purchase orders pending delivery
-- SELECT po.po_number, v.name, po.amount, po.delivery_date
-- FROM purchase_orders po
-- JOIN vendors v ON po.vendor_id = v.id
-- WHERE po.status = 'processing' AND po.delivery_date >= CURRENT_DATE
-- ORDER BY po.delivery_date;

-- Get overdue invoices
-- SELECT i.invoice_number, v.name, i.amount, i.due_date
-- FROM invoices i
-- JOIN vendors v ON i.vendor_id = v.id
-- WHERE i.status != 'paid' AND i.due_date < CURRENT_DATE
-- ORDER BY i.due_date;

-- Get vendor with best quote average
-- SELECT v.id, v.name, AVG(vq.price) as avg_price
-- FROM vendors v
-- JOIN vendor_quotes vq ON v.id = vq.vendor_id
-- GROUP BY v.id, v.name
-- ORDER BY avg_price ASC LIMIT 1;
